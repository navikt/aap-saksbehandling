import { beforeEach, expect, it, vi } from 'vitest';
import { act, render, screen, within } from 'lib/test/CustomRender';
import userEvent from '@testing-library/user-event';
import { ReactNode, use } from 'react';
import {
  hentFlyt,
  hentUnder18Foreldreansvar,
  hentUnder18Grunnlag,
} from 'lib/services/postmottakservice/postmottakservice';
import { BehandlingFlytOgTilstand, Under18Grunnlag } from 'lib/types/postmottakTypes';
import { PostmottakFlytResponse, setPostmottakMockFlytResponse } from 'vitestSetup';
import { Under18MedDataFetching } from './Under18MedDataFetching';

const foreldreansvarRenderinger = vi.hoisted(() => new Map<string, Promise<ReactNode>>());
const send = vi.hoisted(() => vi.fn());

vi.mock('context/postmottak/JournalposterContext', () => ({
  useJournalposter: () => ({
    behandlingOpprettet: '2026-11-27T10:00:00',
    journalposter: [{ journalpostId: '22', tittel: 'Samtykke', dato: '2026-11-28T10:00:00', dokumenter: [] }],
  }),
}));

vi.mock('hooks/postmottak/PostmottakLøsBehovOgGåTilNesteStegHook', () => ({
  usePostmottakLøsBehovOgGåTilNesteSteg: () => ({ løsBehovOgGåTilNesteSteg: send, isLoading: false }),
}));

// DOM-testene bruker use for å rendre den asynkrone serverkomponenten under Suspense.
vi.mock('./Under18ForeldreansvarMedDataFetching', async (importOriginal) => {
  const { Under18ForeldreansvarMedDataFetching } =
    await importOriginal<typeof import('./Under18ForeldreansvarMedDataFetching')>();
  return {
    Under18ForeldreansvarMedDataFetching: (props: Parameters<typeof Under18ForeldreansvarMedDataFetching>[0]) => {
      let innhold = foreldreansvarRenderinger.get(props.behandlingsreferanse);
      if (!innhold) {
        innhold = Under18ForeldreansvarMedDataFetching(props);
        foreldreansvarRenderinger.set(props.behandlingsreferanse, innhold);
      }
      return use(innhold);
    },
  };
});

vi.mock('lib/services/postmottakservice/postmottakservice', () => ({
  hentFlyt: vi.fn(),
  hentUnder18Grunnlag: vi.fn(),
  hentUnder18Foreldreansvar: vi.fn(),
}));

const grunnlag: Under18Grunnlag = {
  behandling: {
    aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE',
    status: 'UTREDES',
    referanse: '456',
    versjon: 4,
    åpneBehov: [],
    vent: [],
    prosesseringFeilet: false,
  },
  aldersgrunnlag: { aldersgruppe: 'SAMTYKKE', fødselsdato: '2009-01-01' },
  samtykkevurdering: { beggeForeldreSamtykket: true },
  søknader: [],
};
const under18Flyt: BehandlingFlytOgTilstand['flyt'] = [
  {
    stegGruppe: 'UNDER18',
    erFullført: false,
    skalVises: true,
    steg: [
      { stegType: 'AVKLAR_UNDER18', avklaringsbehov: [] },
      { stegType: 'AVKLAR_UNDER18_SAMTYKKE', avklaringsbehov: [] },
    ],
  },
];

async function visUnder18() {
  const visning = await Under18MedDataFetching({ behandlingsreferanse: '456' });
  await act(async () => {
    render(visning);
  });
}

beforeEach(() => {
  foreldreansvarRenderinger.clear();
  send.mockClear();
  vi.mocked(hentUnder18Foreldreansvar).mockClear();
  vi.mocked(hentUnder18Grunnlag).mockResolvedValue({ type: 'SUCCESS', status: 200, data: grunnlag });
  vi.mocked(hentUnder18Foreldreansvar).mockResolvedValue({
    type: 'SUCCESS',
    status: 200,
    data: [
      { ansvar: 'felles', harLesetilgang: true, bostedsadresser: [] },
      {
        ansvar: 'felles',
        harLesetilgang: false,
        navn: { fornavn: 'Skjult', etternavn: 'Forelder' },
        bostedsadresser: [{ vegadresse: { adressenavn: 'Skjult adresse' } }],
      },
    ],
  });
});

it.each([false, true])('viser skjemaet med flytens readOnly=%s', async (readOnly) => {
  const flyt = {
    ...PostmottakFlytResponse,
    flyt: under18Flyt,
    aktivGruppe: 'UNDER18' as const,
    aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE' as const,
    behandlingVersjon: 4,
    visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18' as const, readOnly },
  };
  setPostmottakMockFlytResponse(flyt);
  vi.mocked(hentFlyt).mockResolvedValue({ type: 'SUCCESS', status: 200, data: flyt });

  await visUnder18();
  expect(await screen.findByText(/Foreldreansvar/)).toBeVisible();
  expect(JSON.stringify(await foreldreansvarRenderinger.get('456'))).not.toContain('Skjult');

  expect(
    screen.getByRole('radiogroup', { name: /Er samtykket vedlagt og signert av foreldre med foreldreansvar/ })
  ).toBeVisible();
  expect(screen.getByText(/år og \d+ måned(?:er)? \(01\.01\.2009\)/)).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Avklar søknaden' })).not.toBeInTheDocument();
  const samtykke = screen.getByRole('region', { name: 'Vurder samtykke' });
  expect(within(samtykke).getByRole('region', { name: 'Journalførte dokumenter' })).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Under 18 år' })).not.toBeInTheDocument();
  expect(within(samtykke).getByText('Foreldreansvar')).toBeVisible();
  expect(
    within(samtykke).queryByRole('radiogroup', { name: /Er brukeren over 17 år og 9 måneder/ })
  ).not.toBeInTheDocument();
  if (readOnly) {
    expect(screen.queryByRole('button', { name: 'Opprett ny sak' })).not.toBeInTheDocument();
  } else {
    expect(within(samtykke).getByRole('button', { name: 'Opprett ny sak' })).toBeVisible();
    expect(within(samtykke).getByRole('radio', { name: 'Ja' })).toBeChecked();
  }
});

it('beholder journalpostlisten når aldersgrunnlaget mangler', async () => {
  vi.mocked(hentUnder18Grunnlag).mockResolvedValue({
    type: 'SUCCESS',
    status: 200,
    data: { ...grunnlag, aldersgrunnlag: undefined },
  });
  vi.mocked(hentFlyt).mockResolvedValue({
    type: 'SUCCESS',
    status: 200,
    data: { ...PostmottakFlytResponse, flyt: under18Flyt, behandlingVersjon: 4 },
  });

  await visUnder18();

  expect(screen.getByRole('region', { name: 'Journalførte dokumenter' })).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Under 18 år' })).not.toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Vurder samtykke' })).not.toBeInTheDocument();
});

it('låser skjemaet hvis grunnlaget og flyten har ulike versjoner', async () => {
  const flyt = {
    ...PostmottakFlytResponse,
    flyt: under18Flyt,
    aktivGruppe: 'UNDER18' as const,
    aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE' as const,
    behandlingVersjon: 5,
  };
  setPostmottakMockFlytResponse(flyt);
  vi.mocked(hentFlyt).mockResolvedValue({ type: 'SUCCESS', status: 200, data: flyt });

  await visUnder18();

  expect(screen.queryByRole('button', { name: 'Opprett ny sak' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Endre' })).not.toBeInTheDocument();
});

it.each([
  { situasjon: 'uten vent', varPåVent: false, påVent: false, aktivtSteg: 'AVKLAR_UNDER18' },
  { situasjon: 'etter vent', varPåVent: true, påVent: false, aktivtSteg: 'AVKLAR_UNDER18' },
  { situasjon: 'på vent', varPåVent: false, påVent: true, aktivtSteg: 'AVKLAR_UNDER18' },
  { situasjon: 'fra et tidligere steg', varPåVent: false, påVent: false, aktivtSteg: 'OPPRETT_UNDER18_SAK' },
] as const)(
  'oppretter sak uten spørsmål når søkeren har fylt 18 år ($situasjon)',
  async ({ varPåVent, påVent, aktivtSteg }) => {
    const user = userEvent.setup();
    const flyt: BehandlingFlytOgTilstand = {
      ...PostmottakFlytResponse,
      flyt: [
        {
          ...under18Flyt[0],
          steg: [
            under18Flyt[0].steg[0],
            {
              stegType: 'AVKLAR_UNDER18_SAMTYKKE',
              avklaringsbehov: varPåVent
                ? [
                    {
                      definisjon: {
                        name: 'VENT_PA_UNDER18_SAMTYKKE',
                        kode: '1347',
                        type: 'VENTEPUNKT',
                        løsesISteg: 'AVKLAR_UNDER18_SAMTYKKE',
                        kreverToTrinn: false,
                        løsesAv: ['SAKSBEHANDLER_NASJONAL'],
                      },
                      status: 'AVSLUTTET',
                      endringer: [],
                    },
                  ]
                : [],
            },
            { stegType: 'OPPRETT_UNDER18_SAK', avklaringsbehov: [] },
          ],
        },
      ],
      aktivGruppe: 'UNDER18',
      aktivtSteg,
      behandlingVersjon: 4,
      visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18', readOnly: false, visVentekort: påVent },
    };
    setPostmottakMockFlytResponse(flyt);
    vi.mocked(hentFlyt).mockResolvedValue({ type: 'SUCCESS', status: 200, data: flyt });
    vi.mocked(hentUnder18Grunnlag).mockResolvedValue({
      type: 'SUCCESS',
      status: 200,
      data: {
        ...grunnlag,
        behandling: { ...grunnlag.behandling, aktivtSteg: flyt.aktivtSteg },
        aldersgrunnlag: { aldersgruppe: 'FYLT_18', fødselsdato: '2008-11-27' },
        samtykkevurdering: varPåVent ? { beggeForeldreSamtykket: false } : undefined,
      },
    });

    await visUnder18();

    const vurdering = screen.getByRole('region', { name: 'Søkeren har fylt 18 år' });
    expect(within(vurdering).queryByRole('radio')).not.toBeInTheDocument();
    expect(hentUnder18Foreldreansvar).not.toHaveBeenCalled();
    expect(screen.queryByRole('region', { name: 'Vurder samtykke' })).not.toBeInTheDocument();

    if (aktivtSteg !== 'AVKLAR_UNDER18') {
      await user.click(within(vurdering).getByRole('button', { name: 'Endre' }));
    }
    await user.click(within(vurdering).getByRole('button', { name: 'Opprett ny sak' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(send).toHaveBeenCalledExactlyOnceWith({
      referanse: '456',
      behandlingVersjon: 4,
      behov: { behovstype: '1344', situasjon: 'SØKER_FYLT_18', søkerVilFortsette: true },
    });
  }
);

it.each(['FOR_UNG', 'FYLT_18'] as const)(
  'skjuler samtykkekortet når søknaden skal henlegges for %s',
  async (aldersgruppe) => {
    vi.mocked(hentUnder18Grunnlag).mockResolvedValue({
      type: 'SUCCESS',
      status: 200,
      data: {
        ...grunnlag,
        behandling: { ...grunnlag.behandling, aktivtSteg: 'AVKLAR_UNDER18' },
        aldersgrunnlag: { aldersgruppe, fødselsdato: '2009-01-01' },
        søknadsavklaring: {
          situasjon: aldersgruppe === 'FOR_UNG' ? 'SØKER_FOR_UNG' : 'SØKER_FYLT_18',
          søkerVilFortsette: false,
        },
      },
    });
    const flyt: BehandlingFlytOgTilstand = {
      ...PostmottakFlytResponse,
      flyt: under18Flyt,
      aktivGruppe: 'UNDER18',
      aktivtSteg: 'AVKLAR_UNDER18',
      behandlingVersjon: 4,
      visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18', readOnly: false },
    };
    setPostmottakMockFlytResponse(flyt);
    vi.mocked(hentFlyt).mockResolvedValue({ type: 'SUCCESS', status: 200, data: flyt });

    await visUnder18();

    expect(hentUnder18Foreldreansvar).not.toHaveBeenCalled();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    if (aldersgruppe === 'FYLT_18') {
      expect(screen.getByText('Søkeren ønsket ikke å fortsette med søknaden.')).toBeVisible();
      expect(screen.queryByRole('button', { name: 'Opprett ny sak' })).not.toBeInTheDocument();
    } else {
      expect(screen.getByRole('button', { name: 'Henlegg søknaden' })).toBeVisible();
    }
  }
);

it('viser oversikten og samtykkekortet mens foreldreansvar hentes', async () => {
  const flyt: BehandlingFlytOgTilstand = {
    ...PostmottakFlytResponse,
    flyt: under18Flyt,
    aktivGruppe: 'UNDER18',
    aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE',
    behandlingVersjon: 4,
    visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18', readOnly: false },
  };
  setPostmottakMockFlytResponse(flyt);
  vi.mocked(hentFlyt).mockResolvedValue({ type: 'SUCCESS', status: 200, data: flyt });
  const oppslag = Promise.withResolvers<Awaited<ReturnType<typeof hentUnder18Foreldreansvar>>>();
  vi.mocked(hentUnder18Foreldreansvar).mockReturnValue(oppslag.promise);

  await visUnder18();

  expect(hentUnder18Foreldreansvar).toHaveBeenCalledWith('456');
  const samtykke = screen.getByRole('region', { name: 'Vurder samtykke' });
  expect(within(samtykke).getByRole('radio', { name: 'Ja' })).toBeChecked();
  expect(within(samtykke).getByRole('button', { name: 'Opprett ny sak' })).toBeVisible();
  expect(screen.queryByText('Ingen opplysninger om foreldreansvar er registrert.')).not.toBeInTheDocument();

  await act(async () => {
    oppslag.resolve({
      type: 'SUCCESS',
      status: 200,
      data: [{ ansvar: 'felles', harLesetilgang: true, bostedsadresser: [] }],
    });
  });

  expect(await within(samtykke).findByText('Foreldreansvar')).toBeVisible();
});

it('beholder tidligere svar og kan sette på vent når foreldreansvar ikke kan hentes', async () => {
  const user = userEvent.setup();
  const flyt: BehandlingFlytOgTilstand = {
    ...PostmottakFlytResponse,
    flyt: under18Flyt,
    aktivGruppe: 'UNDER18',
    aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE',
    behandlingVersjon: 4,
    visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18', readOnly: false },
  };
  setPostmottakMockFlytResponse(flyt);
  vi.mocked(hentFlyt).mockResolvedValue({
    type: 'SUCCESS',
    status: 200,
    data: flyt,
  });
  vi.mocked(hentUnder18Foreldreansvar).mockResolvedValue({
    type: 'ERROR',
    status: 500,
    apiException: { message: 'Kunne ikke hente foreldreansvar' },
  });

  await visUnder18();

  const samtykke = screen.getByRole('region', { name: 'Vurder samtykke' });
  expect(await within(samtykke).findByText('Kunne ikke hente foreldreansvar')).toBeVisible();
  expect(within(samtykke).getByRole('radio', { name: 'Ja' })).toBeChecked();
  expect(screen.queryByText('Ingen opplysninger om foreldreansvar er registrert.')).not.toBeInTheDocument();

  await user.click(within(samtykke).getByRole('radio', { name: 'Nei' }));
  await user.click(within(samtykke).getByRole('button', { name: 'Sett behandlingen på vent' }));

  expect(send).toHaveBeenCalledExactlyOnceWith({
    referanse: '456',
    behandlingVersjon: 4,
    behov: { behovstype: '1345', beggeForeldreSamtykket: false },
  });
});

it.each(['SAMTYKKE', 'FYLT_18'] as const)(
  'viser lagret vurdering uten redigeringsmulighet etter fullføring for %s',
  async (aldersgruppe) => {
    const user = userEvent.setup();
    const samtykke = aldersgruppe === 'SAMTYKKE';
    const stegType = samtykke ? 'AVKLAR_UNDER18_SAMTYKKE' : 'AVKLAR_UNDER18';
    const flyt: BehandlingFlytOgTilstand = {
      ...PostmottakFlytResponse,
      flyt: [
        {
          ...under18Flyt[0],
          erFullført: true,
          steg: [
            {
              stegType,
              avklaringsbehov: [
                {
                  definisjon: {
                    name: samtykke ? 'AVKLAR_UNDER18_SAMTYKKE' : 'AVKLAR_UNDER18_SØKNAD',
                    kode: samtykke ? '1345' : '1344',
                    type: samtykke ? 'MANUELT_PÅKREVD' : 'MANUELT_FRIVILLIG',
                    løsesISteg: stegType,
                    kreverToTrinn: false,
                    løsesAv: ['SAKSBEHANDLER_NASJONAL'],
                  },
                  status: 'AVSLUTTET',
                  endringer: [],
                },
              ],
            },
          ],
        },
      ],
      aktivGruppe: 'IVERKSETTES',
      aktivtSteg: 'IVERKSETTES',
      behandlingVersjon: 4,
      visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18', readOnly: false },
    };
    setPostmottakMockFlytResponse(flyt);
    vi.mocked(hentFlyt).mockResolvedValue({ type: 'SUCCESS', status: 200, data: flyt });
    vi.mocked(hentUnder18Grunnlag).mockResolvedValue({
      type: 'SUCCESS',
      status: 200,
      data: {
        ...grunnlag,
        behandling: { ...grunnlag.behandling, aktivtSteg: 'IVERKSETTES', status: 'AVSLUTTET' },
        aldersgrunnlag: { aldersgruppe, fødselsdato: '2009-01-01' },
        samtykkevurdering: samtykke ? { beggeForeldreSamtykket: true } : undefined,
        søknadsavklaring: samtykke ? undefined : { situasjon: 'SØKER_FYLT_18', søkerVilFortsette: false },
      },
    });

    await visUnder18();

    const vurdering = screen.getByRole('region', { name: samtykke ? 'Vurder samtykke' : 'Søkeren har fylt 18 år' });
    if (samtykke) {
      const svar = within(vurdering).getByRole('radio', { name: 'Ja' });
      expect(svar).toBeChecked();
      await user.click(within(vurdering).getByRole('radio', { name: 'Nei' }));
      expect(svar).toBeChecked();
    } else {
      expect(within(vurdering).getByText('Søkeren ønsket ikke å fortsette med søknaden.')).toBeVisible();
      expect(within(vurdering).queryByRole('radio')).not.toBeInTheDocument();
    }
    expect(screen.queryByRole('button', { name: 'Endre' })).not.toBeInTheDocument();
    expect(within(vurdering).queryByRole('button', { name: /^Opprett/ })).not.toBeInTheDocument();
    expect(within(vurdering).queryByRole('button', { name: /^Henlegg/ })).not.toBeInTheDocument();

    expect(send).not.toHaveBeenCalled();
  }
);
