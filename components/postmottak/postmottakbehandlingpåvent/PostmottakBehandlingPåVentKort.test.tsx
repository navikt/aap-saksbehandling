import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PostmottakBehandlingPVentKort } from 'components/postmottak/postmottakbehandlingpåvent/PostmottakBehandlingPåVentKort';
import { OverstyrTildelingContextProvider } from 'context/saksbehandling/OverstyrTildelingContext';
import { hentTildeltStatusClient } from 'lib/oppgaveClientApi';
import { postmottakLøsBehovClient } from 'lib/postmottakClientApi';
import { Venteinformasjon } from 'lib/types/postmottakTypes';
import { useParams, useRouter } from 'next/navigation';

vi.mock('lib/oppgaveClientApi', () => ({ hentTildeltStatusClient: vi.fn() }));
vi.mock('lib/postmottakClientApi', () => ({ postmottakLøsBehovClient: vi.fn() }));

const informasjon: Venteinformasjon = {
  definisjon: {
    name: 'VENT_PA_UNDER18_SAMTYKKE',
    kode: '1347',
    type: 'VENTEPUNKT',
    løsesISteg: 'AVKLAR_UNDER18_SAMTYKKE',
    kreverToTrinn: false,
    løsesAv: ['SAKSBEHANDLER_NASJONAL'],
  },
  grunn: 'VENTER_PÅ_MEDISINSKE_OPPLYSNINGER',
  frist: new Date('2020-10-02').toDateString(),
  begrunnelse: 'Venter på legeerklæring',
};

function visVentekort(definisjon = informasjon.definisjon, readOnly = false) {
  render(
    <OverstyrTildelingContextProvider>
      <PostmottakBehandlingPVentKort
        informasjon={{ ...informasjon, definisjon }}
        behandlingsreferanse="456"
        behandlingVersjon={4}
        aktivtSteg="AVKLAR_UNDER18_SAMTYKKE"
        readOnly={readOnly}
      />
    </OverstyrTildelingContextProvider>
  );
}

describe('behandlingPåVentKort', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useParams).mockReturnValue({ behandlingsreferanse: '456', aktivGruppe: 'UNDER18' });
    vi.mocked(hentTildeltStatusClient).mockResolvedValue({
      type: 'SUCCESS',
      data: { erTildeltInnloggetBruker: true },
    });
  });

  it('skal vise begrunnelse', () => {
    visVentekort();
    const begrunnelseLabel = screen.getByText('Begrunnelse');
    expect(begrunnelseLabel).toBeVisible();

    const begrunnelseVerdi = screen.getByText('Venter på legeerklæring');
    expect(begrunnelseVerdi).toBeVisible();
  });

  it('skal vise grunn', () => {
    visVentekort();
    const årsakLabel = screen.getByText('Årsak');
    expect(årsakLabel).toBeVisible();
    const årsakValue = screen.getByText(/venter på medisinske opplysninger/i);
    expect(årsakValue).toBeVisible();
  });

  it('skal vise fristen som er satt', () => {
    visVentekort();
    const fristLabel = screen.getByText('Frem til');
    expect(fristLabel).toBeVisible();
    const fristValue = screen.getByText('02.10.2020');
    expect(fristValue).toBeVisible();
  });

  it('tar av samtykkevent uten å sende et samtykkesvar og oppdaterer siden etter prosessering', async () => {
    const router = {
      bfcacheId: 'test',
      push: vi.fn(),
      replace: vi.fn(),
      refresh: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      prefetch: vi.fn(),
    };
    vi.mocked(useRouter).mockReturnValue(router);
    const eventSource = new EventSource('test');
    vi.mocked(EventSource).mockImplementationOnce(function () {
      return eventSource;
    });
    vi.mocked(postmottakLøsBehovClient).mockResolvedValue({ type: 'SUCCESS', data: undefined });
    visVentekort();

    await userEvent.click(screen.getByRole('button', { name: 'Åpne behandling' }));

    expect(postmottakLøsBehovClient).toHaveBeenCalledExactlyOnceWith({
      referanse: '456',
      behandlingVersjon: 4,
      behov: { behovstype: '1347' },
    });
    await act(async () => {
      eventSource.onmessage?.(new MessageEvent('message', { data: JSON.stringify({ status: 'DONE' }) }));
    });
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('viser feil fra innsending og lar saksbehandler prøve på nytt', async () => {
    vi.mocked(postmottakLøsBehovClient).mockResolvedValue({
      type: 'ERROR',
      status: 400,
      apiException: { message: 'Behandlingen er ikke lenger på vent av denne grunnen.' },
    });
    visVentekort();

    await userEvent.click(screen.getByRole('button', { name: 'Åpne behandling' }));

    expect(await screen.findByText('Behandlingen er ikke lenger på vent av denne grunnen.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Åpne behandling' })).toBeEnabled();
  });

  it.each([
    {
      definisjon: { ...informasjon.definisjon, name: 'VENT_PA_GOSYS', kode: '1342', løsesISteg: 'AVKLAR_TEMA' },
      readOnly: false,
    },
    { definisjon: informasjon.definisjon, readOnly: true },
  ] satisfies { definisjon: Venteinformasjon['definisjon']; readOnly: boolean }[])(
    'tilbyr ikke åpning for $definisjon.name med readOnly=$readOnly',
    ({ definisjon, readOnly }) => {
      visVentekort(definisjon, readOnly);
      expect(screen.queryByRole('button', { name: 'Åpne behandling' })).not.toBeInTheDocument();
    }
  );
});
