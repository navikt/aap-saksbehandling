import { userEvent } from '@testing-library/user-event';
import { render, screen, waitFor } from 'lib/test/CustomRender';
import { MellomlagretVurdering, VedtakslengdeBeslutning, VedtakslengdeGrunnlag } from 'lib/types/types';
import { Behovstype } from 'lib/utils/form';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import createFetchMock from 'vitest-fetch-mock';
import { defaultFlytResponse, setMockFlytResponse } from 'vitestSetup';

import { VedtakslengdeBeslutningSteg } from 'components/behandlinger/vedtakslengde/VedtakslengdeBeslutningSteg';

const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();
const user = userEvent.setup();

const { løsAvklaringsbehov } = vi.hoisted(() => ({ løsAvklaringsbehov: vi.fn() }));
vi.mock('hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov', () => ({
  useLøsAvklaringsbehov: () => ({ løsAvklaringsbehov, løsAvklaringsbehovIsLoading: false }),
}));

// SWR-mocken i vitestSetup gir ny mutate ved hver render, og det avbryter lagring av utkast
const { refetchBekreftVurderingerGrunnlagClient } = vi.hoisted(() => ({
  refetchBekreftVurderingerGrunnlagClient: vi.fn(),
}));
vi.mock('hooks/saksbehandling/BekrefteVurderingerHook', () => ({
  useBekreftVurderingerGrunnlag: () => ({ refetchBekreftVurderingerGrunnlagClient }),
}));

beforeEach(() => {
  setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'FASTSETT_VEDTAKSLENGDE' });
  løsAvklaringsbehov.mockClear();
  fetchMock.resetMocks();
});

const beslutning = (overstyr: Partial<VedtakslengdeBeslutning> = {}): VedtakslengdeBeslutning => ({
  endring: 'FØRSTE',
  sluttdato: '2027-09-06',
  forrigeSluttdato: null,
  manuellVurdering: false,
  begrunnelse: 'Begrunnelse',
  årsaker: ['MAKS_ETT_ÅR'],
  vurderingerMeta: {},
  ...overstyr,
});

const beholdt = beslutning({ endring: 'BEHOLDT', forrigeSluttdato: '2027-09-06', manuellVurdering: true });
const automatisk = beslutning({ endring: 'FORLENGET', sluttdato: '2028-09-06', forrigeSluttdato: '2027-09-06' });

const grunnlag = ({
  vedtatte = [beslutning()],
  nye = [],
  vedtattSluttdato = '2027-09-06',
}: {
  vedtatte?: VedtakslengdeBeslutning[];
  nye?: VedtakslengdeBeslutning[];
  vedtattSluttdato?: string | null;
} = {}): VedtakslengdeGrunnlag => ({
  harTilgangTilÅSaksbehandle: true,
  beslutninger: { vedtattSluttdato, vedtatte, nye },
  ikkeRelevantePerioder: [],
  behøverVurderinger: [],
  kanVurderes: [{ fom: '2026-06-22', tom: '2030-10-10' }],
  nyeVurderinger: [],
  sisteVedtatteVurderinger: [],
});

const utkast = (vurdering: object): MellomlagretVurdering => ({
  avklaringsbehovkode: Behovstype.FASTSETT_VEDTAKSLENGDE,
  behandlingId: { id: 1 },
  data: JSON.stringify({ vurderinger: [vurdering] }),
  vurdertDato: '2026-12-01T12:00:00.000',
  vurdertAv: 'Jan T. Loven',
});

const vis = (
  data: VedtakslengdeGrunnlag,
  props: { erVedtakslengdeManuelt?: boolean; initialMellomlagretVurdering?: MellomlagretVurdering } = {}
) =>
  render(
    <VedtakslengdeBeslutningSteg
      grunnlag={data}
      behandlingVersjon={0}
      readOnly={false}
      erVedtakslengdeManuelt={false}
      {...props}
    />
  );

const leggTil = () => user.click(screen.getByRole('button', { name: 'Legg til ny vurdering' }));
const bekreft = () => user.click(screen.getByRole('button', { name: 'Bekreft' }));
const velgBehold = () => user.click(screen.getByRole('radio', { name: 'Behold sluttdato' }));
const datofelt = () => screen.queryByRole('textbox', { name: 'Sett ny sluttdato for vedtaksperiode' });
const begrunnelsefelt = () => screen.getByRole('textbox', { name: 'Begrunnelse for endring av vedtakslengde' });
const fyllUtBegrunnelseOgÅrsak = async () => {
  await user.type(begrunnelsefelt(), 'Min begrunnelse');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Årsak til vedtaksperiode' }), 'MAKS_ETT_ÅR');
};
const overskrifter = () => screen.getAllByText(/^(Vedtak til og med|Sluttdato beholdt:|Forlenget til og med)/);

describe('Vurderinger', () => {
  it('viser vedtatt sluttdato uten å stryke noe når datoen beholdes i denne behandlingen', () => {
    const { container } = vis(grunnlag({ nye: [beholdt] }));

    expect(screen.getByText('Vedtak til og med 6. september 2027')).toBeVisible();
    expect(screen.getByText('Ny vurdering: sluttdato 6. september 2027 beholdes')).toBeVisible();
    expect(screen.queryByText(/5\. september 2027/)).not.toBeInTheDocument();
    expect(container.querySelector('[class*="streketUtTekst"]')).toBeNull();
  });

  it('viser en sluttdato som ble beholdt i en tidligere behandling', () => {
    vis(grunnlag({ vedtatte: [beslutning(), beholdt] }));

    expect(screen.getByText('Sluttdato beholdt: 6. september 2027')).toBeVisible();
  });

  it('viser beholdt og så forlenget i rekkefølge', () => {
    const forlenget = beslutning({ endring: 'FORLENGET', sluttdato: '2028-09-06', forrigeSluttdato: '2027-09-06' });
    vis(grunnlag({ vedtatte: [beslutning(), beholdt, forlenget], vedtattSluttdato: '2028-09-06' }));

    expect(overskrifter().map((e) => e.textContent)).toEqual([
      'Vedtak til og med 6. september 2027',
      'Sluttdato beholdt: 6. september 2027',
      'Forlenget til og med 6. september 2028',
    ]);
  });

  it('viser en automatisk førstegangsvurdering uten vedtatt sluttdato og uten «Behold sluttdato»', async () => {
    vis(grunnlag({ vedtatte: [], nye: [beslutning()], vedtattSluttdato: null }));
    await leggTil();

    expect(screen.getByText('Vedtak til og med 6. september 2027')).toBeVisible();
    expect(screen.queryByText('Vedtatt sluttdato')).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Behold sluttdato' })).not.toBeInTheDocument();
  });

  it('merker automatisk vurdering som erstattet når det finnes en manuell', () => {
    const manuell = beslutning({ endring: 'FORLENGET', sluttdato: '2029-03-01', manuellVurdering: true });
    vis(grunnlag({ nye: [automatisk, manuell] }));

    expect(screen.getByText('Erstattet av manuell vurdering')).toBeVisible();
  });
});

describe('Behold sluttdato', () => {
  it('skjuler datofeltet og sender vedtatt sluttdato', async () => {
    vis(grunnlag());
    await leggTil();
    await velgBehold();
    await fyllUtBegrunnelseOgÅrsak();

    expect(datofelt()).not.toBeInTheDocument();
    await bekreft();

    expect(løsAvklaringsbehov.mock.calls[0][0].behov.løsningerForPerioder).toEqual([
      {
        fom: '2027-09-06',
        tom: '2027-09-06',
        sluttdato: '2027-09-06',
        begrunnelse: 'Min begrunnelse',
        årsaker: ['MAKS_ETT_ÅR'],
      },
    ]);
  });

  it('sender ikke uten begrunnelse', async () => {
    vis(grunnlag());
    await leggTil();
    await velgBehold();
    await bekreft();

    expect(screen.getAllByText('Du må gi en begrunnelse')[0]).toBeVisible();
    expect(løsAvklaringsbehov).not.toHaveBeenCalled();
  });

  it('tømmer datoen når saksbehandler bytter tilbake til «Forleng vedtak»', async () => {
    vis(grunnlag());
    await leggTil();
    await velgBehold();
    await user.click(screen.getByRole('radio', { name: 'Forleng vedtak' }));

    expect(datofelt()).toHaveValue('');
  });

  it('vises ikke når det finnes en ny automatisk vurdering', async () => {
    vis(grunnlag({ nye: [automatisk] }));
    await leggTil();

    expect(screen.queryByRole('radio', { name: 'Behold sluttdato' })).not.toBeInTheDocument();
    expect(screen.getByText('Sluttdatoen må være senere enn 06.09.2028')).toBeVisible();
  });

  it('viser til «Behold sluttdato» når datoen ikke er senere enn den vedtatte', async () => {
    vis(grunnlag());
    await leggTil();
    await user.type(datofelt()!, '06.09.2027');
    await fyllUtBegrunnelseOgÅrsak();
    await bekreft();

    expect(
      screen.getAllByText(
        'Sluttdatoen må være senere enn 06.09.2027. Velg «Behold sluttdato» hvis datoen ikke skal endres.'
      )[0]
    ).toBeVisible();
    expect(løsAvklaringsbehov).not.toHaveBeenCalled();
  });

  it('er valgt når en lagret vurdering beholdt sluttdatoen', () => {
    vis(grunnlag({ nye: [beholdt] }));

    expect(screen.getByRole('radio', { name: 'Behold sluttdato', hidden: true })).toBeChecked();
  });
});

describe('Utkast', () => {
  it('fyller ut dato og begrunnelse fra et gammelt utkast', () => {
    vis(grunnlag(), {
      initialMellomlagretVurdering: utkast({
        fraDato: '07.09.2027',
        sluttdato: '01.03.2029',
        begrunnelse: 'Fra utkast',
        erNyVurdering: true,
        manuellVurdering: true,
        endring: 'FORLENGELSE',
      }),
    });

    expect(datofelt()).toHaveValue('01.03.2029');
    expect(begrunnelsefelt()).toHaveValue('Fra utkast');
  });

  it('lagrer både fraDato og sluttdato når sluttdatoen beholdes', async () => {
    fetchMock.mockResponse(JSON.stringify({ type: 'SUCCESS', status: 200, data: {} }));
    vis(grunnlag());
    await leggTil();
    await velgBehold();

    await waitFor(() => expect(fetchMock).toHaveBeenCalled(), { timeout: 4000 });
    const body = JSON.parse(fetchMock.mock.calls.at(-1)![1]!.body as string);
    expect(JSON.parse(body.data).vurderinger[0]).toMatchObject({ fraDato: '07.09.2027', sluttdato: '06.09.2027' });
  });
});

describe('Manuell vurdering er påkrevd', () => {
  it('åpner et tomt kort, og krever en vurdering hvis det fjernes', async () => {
    vis(grunnlag(), { erVedtakslengdeManuelt: true });

    expect(begrunnelsefelt()).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Fjern vurdering' }));
    await user.click(screen.getByRole('button', { name: 'Slett' }));
    await bekreft();

    expect(screen.getByRole('link', { name: 'Du må vurdere vedtakslengden' })).toHaveAttribute(
      'href',
      '#FASTSETT_VEDTAKSLENGDE'
    );
    expect(løsAvklaringsbehov).not.toHaveBeenCalled();
  });

  it('er ikke påkrevd med en ny automatisk vurdering', async () => {
    vis(grunnlag({ nye: [automatisk] }), { erVedtakslengdeManuelt: true });
    await bekreft();

    expect(løsAvklaringsbehov).toHaveBeenCalled();
  });
});
