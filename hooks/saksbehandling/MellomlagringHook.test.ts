import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { Behovstype } from 'lib/utils/form';
import { MellomlagretVurdering } from 'lib/types/types';

const lagreMock = vi.hoisted(() => vi.fn());
const slettMock = vi.hoisted(() => vi.fn());
const refetchMock = vi.hoisted(() => vi.fn());

// swr er mocket globalt og gir ustabil refetch, som ellers avbryter debounce i hver render
vi.mock('hooks/saksbehandling/BekrefteVurderingerHook', () => ({
  useBekreftVurderingerGrunnlag: () => ({ grunnlag: undefined, refetchBekreftVurderingerGrunnlagClient: refetchMock }),
}));

vi.mock('lib/clientApi', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  clientLagreMellomlagring: lagreMock,
  clientSlettMellomlagring: slettMock,
}));

type TestForm = { begrunnelse: string; metadata: string };

const startverdier: TestForm = { begrunnelse: 'Start', metadata: 'ikke et felt på skjermen' };

const lagretVurdering: MellomlagretVurdering = {
  avklaringsbehovkode: '5006',
  behandlingId: { id: 1 },
  data: '{}',
  vurdertDato: '2025-08-21T12:00:00.000',
  vurdertAv: 'Jan T. Loven',
};

const suksess = <T>(data: T) => Promise.resolve({ type: 'SUCCESS', status: 200, data });
const feil = () => Promise.resolve({ type: 'ERROR', status: 500, apiException: { message: 'feil' } });

/** Skjema som bruker shouldUnregister, der bare `begrunnelse` er et felt på skjermen. */
function renderMellomlagring(initialMellomlagring?: MellomlagretVurdering) {
  return renderHook(() => {
    const form = useForm<TestForm>({ defaultValues: startverdier, shouldUnregister: true });
    // Registrerer feltet slik Controller gjør når det rendres
    form.register('begrunnelse');
    const mellomlagring = useMellomlagring(Behovstype.AVKLAR_BISTANDSBEHOV_KODE, initialMellomlagring, form);
    return { form, ...mellomlagring };
  });
}

async function gåFremITid(millisekunder: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(millisekunder);
  });
}

function brukerSkriver(result: ReturnType<typeof renderMellomlagring>['result'], tekst: string) {
  act(() => {
    result.current.form.setValue('begrunnelse', tekst, { shouldDirty: true });
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  lagreMock.mockReset().mockImplementation(() => suksess({ mellomlagretVurdering: lagretVurdering }));
  slettMock.mockReset().mockImplementation(() => suksess({}));
  refetchMock.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('autosave', () => {
  it('lagrer 3 sekunder etter at bruker har endret skjemaet', async () => {
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'Ny tekst');
    await gåFremITid(2999);
    expect(lagreMock).not.toHaveBeenCalled();

    await gåFremITid(1);
    expect(lagreMock).toHaveBeenCalledTimes(1);
    expect(lagreMock).toHaveBeenCalledWith({
      avklaringsbehovkode: '5006',
      behandlingsReferanse: '456',
      data: JSON.stringify({ begrunnelse: 'Ny tekst' }),
    });
  });

  it('lagrer bare siste verdi når bruker skriver flere ganger innen 3 sekunder', async () => {
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'N');
    await gåFremITid(1000);
    brukerSkriver(result, 'Ny');
    await gåFremITid(3000);

    expect(lagreMock).toHaveBeenCalledTimes(1);
    expect(lagreMock).toHaveBeenCalledWith(expect.objectContaining({ data: JSON.stringify({ begrunnelse: 'Ny' }) }));
  });

  it('lagrer ikke det samme to ganger', async () => {
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'Ny tekst');
    await gåFremITid(3000);
    brukerSkriver(result, 'Ny tekst');
    await gåFremITid(3000);

    expect(lagreMock).toHaveBeenCalledTimes(1);
  });

  it('lagrer ikke når skjemaet bare mangler felt som ikke er på skjermen', async () => {
    const { result } = renderMellomlagring();

    // values er { begrunnelse } mens defaultValues også har metadata
    brukerSkriver(result, startverdier.begrunnelse);
    await gåFremITid(3000);

    expect(lagreMock).not.toHaveBeenCalled();
  });

  it('lagrer ikke etter at brukeren har skrevet noe og så trykket avbryt (reset uten sletting)', async () => {
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'Ny tekst');
    act(() => result.current.form.reset(startverdier));
    await gåFremITid(3000);

    expect(lagreMock).not.toHaveBeenCalled();
  });

  it('avbryter ventende lagring når brukeren skriver tilbake til startverdien', async () => {
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'Ny tekst');
    brukerSkriver(result, startverdier.begrunnelse);
    await gåFremITid(3000);

    expect(lagreMock).not.toHaveBeenCalled();
  });

  it('lagrer når brukeren skriver tilbake til startverdien etter at et utkast er lagret', async () => {
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'Ny tekst');
    await gåFremITid(3000);
    brukerSkriver(result, startverdier.begrunnelse);
    await gåFremITid(3000);

    expect(lagreMock).toHaveBeenCalledTimes(2);
    expect(lagreMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ data: JSON.stringify({ begrunnelse: startverdier.begrunnelse }) })
    );
  });

  it('setter mellomlagretVurdering fra svaret etter lagring', async () => {
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'Ny tekst');
    await gåFremITid(3000);

    expect(result.current.mellomlagretVurdering).toEqual(lagretVurdering);
  });

  it('beholder mellomlagretVurdering når lagring feiler', async () => {
    lagreMock.mockImplementation(feil);
    const { result } = renderMellomlagring();

    brukerSkriver(result, 'Ny tekst');
    await gåFremITid(3000);

    expect(result.current.mellomlagretVurdering).toBeUndefined();
  });
});

describe('slettMellomlagring', () => {
  it('sletter hos server, nullstiller state og kaller callback', async () => {
    const { result } = renderMellomlagring(lagretVurdering);
    const callback = vi.fn();

    await act(async () => {
      await result.current.slettMellomlagring(callback);
    });

    expect(slettMock).toHaveBeenCalledWith({
      behandlingsreferanse: '456',
      behovstype: Behovstype.AVKLAR_BISTANDSBEHOV_KODE,
    });
    expect(result.current.mellomlagretVurdering).toBeUndefined();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('beholder utkastet og kaller ikke callback når sletting feiler', async () => {
    slettMock.mockImplementation(feil);
    const { result } = renderMellomlagring(lagretVurdering);
    const callback = vi.fn();

    await act(async () => {
      await result.current.slettMellomlagring(callback);
    });

    expect(result.current.mellomlagretVurdering).toEqual(lagretVurdering);
    expect(callback).not.toHaveBeenCalled();
  });

  it('avbryter ventende lagring', async () => {
    const { result } = renderMellomlagring(lagretVurdering);

    brukerSkriver(result, 'Ny tekst');
    await act(async () => {
      await result.current.slettMellomlagring();
    });
    await gåFremITid(3000);

    expect(lagreMock).not.toHaveBeenCalled();
  });

  it('lagrer ikke på nytt når skjemaet resettes etter sletting', async () => {
    const { result } = renderMellomlagring(lagretVurdering);

    brukerSkriver(result, 'Ny tekst');
    await act(async () => {
      await result.current.slettMellomlagring(() => result.current.form.reset({ begrunnelse: '', metadata: '' }));
    });
    await gåFremITid(3000);

    expect(lagreMock).not.toHaveBeenCalled();
  });

  it('lagrer igjen når bruker skriver noe nytt etter sletting', async () => {
    const { result } = renderMellomlagring(lagretVurdering);

    brukerSkriver(result, 'Ny tekst');
    await act(async () => {
      await result.current.slettMellomlagring(() => result.current.form.reset({ begrunnelse: '', metadata: '' }));
    });
    brukerSkriver(result, 'Skriver på nytt');
    await gåFremITid(3000);

    expect(lagreMock).toHaveBeenCalledTimes(1);
  });
});

describe('nullstillMellomlagretVurdering', () => {
  it('nullstiller state og avbryter ventende lagring', async () => {
    const { result } = renderMellomlagring(lagretVurdering);

    brukerSkriver(result, 'Ny tekst');
    act(() => result.current.nullstillMellomlagretVurdering());
    await gåFremITid(3000);

    expect(result.current.mellomlagretVurdering).toBeUndefined();
    expect(lagreMock).not.toHaveBeenCalled();
  });

  it('lagrer ikke verdiene som akkurat ble løst selv om skjemaet sender ut dem på nytt', async () => {
    const { result } = renderMellomlagring(lagretVurdering);

    brukerSkriver(result, 'Løst tekst');
    act(() => result.current.nullstillMellomlagretVurdering());
    brukerSkriver(result, 'Løst tekst');
    await gåFremITid(3000);

    expect(lagreMock).not.toHaveBeenCalled();
  });

  it('lagrer igjen når bruker endrer noe etter at behovet er løst', async () => {
    const { result } = renderMellomlagring(lagretVurdering);

    brukerSkriver(result, 'Løst tekst');
    act(() => result.current.nullstillMellomlagretVurdering());
    brukerSkriver(result, 'Endret etter løsning');
    await gåFremITid(3000);

    expect(lagreMock).toHaveBeenCalledTimes(1);
  });
});
