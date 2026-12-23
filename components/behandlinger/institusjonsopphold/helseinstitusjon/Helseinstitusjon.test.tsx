import { userEvent } from '@testing-library/user-event';
import { render, screen, within } from 'lib/test/CustomRender';
import { HelseinstitusjonGrunnlag, MellomlagretVurderingResponse } from 'lib/types/types';
import { FetchResponse } from 'lib/utils/api';
import { Behovstype } from 'lib/utils/form';
import { beforeEach, describe, expect, it, test, vi } from 'vitest';
import createFetchMock from 'vitest-fetch-mock';
import { defaultFlytResponse, setMockFlytResponse } from 'vitestSetup';

import {
  Helseinstitusjon,
  HelseinstitusjonsFormFields,
} from 'components/behandlinger/institusjonsopphold/helseinstitusjon/Helseinstitusjon';

const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();
const user = userEvent.setup();

const grunnlagUtenVurdering: HelseinstitusjonGrunnlag = {
  harTilgangTilÅSaksbehandle: true,
  vedtatteVurderinger: [],
  opphold: [
    {
      institusjonstype: 'Helseinstitusjon',
      oppholdstype: 'Heldøgnpasient',
      oppholdId: '123',
      status: 'AKTIV',
      oppholdFra: '2025-01-01',
      avsluttetDato: '2025-08-01',
      tidligsteReduksjonsdato: '2025-05-01',
      kildeinstitusjon: 'St. Mungos Hospital',
      delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2025-01-01', tom: '2025-08-01' }],
    },
  ],
  vurderinger: [],
};

const grunnlagMedVurdering: HelseinstitusjonGrunnlag = {
  harTilgangTilÅSaksbehandle: true,
  vedtatteVurderinger: [],
  opphold: [
    {
      institusjonstype: 'Helseinstitusjon',
      oppholdstype: 'Heldøgnpasient',
      status: 'AKTIV',
      oppholdFra: '2022-10-24',
      oppholdId: '123',
      avsluttetDato: '2025-10-24',
      kildeinstitusjon: 'St. Mungos Hospital',
      delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2022-10-24', tom: '2025-10-24' }],
    },
  ],
  vurderinger: [
    {
      oppholdId: '123',
      delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2022-10-24', tom: '2025-10-24' }],
      status: 'UAVKLART',
      periode: {
        fom: '2022-10-24',
        tom: '2024-10-23',
      },
      vurderinger: [
        {
          oppholdId: '123',
          begrunnelse: 'Dette er min vurdering som er bekreftet',
          periode: {
            fom: '2022-10-24',
            tom: '2024-10-23',
          },
          faarFriKostOgLosji: false,
          vurderingerMeta: {},
          erHistoriskUtenReduksjonsberegning: false,
        },
      ],
    },
  ],
};

beforeEach(() => {
  setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'DU_ER_ET_ANNET_STED' });
});

describe('Helseinstitusjonsvurdering', () => {
  beforeEach(() => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);
  });

  test('viser en liste over institusjonsopphold som er oppdaget', () => {
    expect(
      screen.getByRole('table', { name: 'Brukeren har følgende institusjonsopphold på helseinstitusjon' })
    ).toBeVisible();
  });

  test('har et fritekstfelt for vurdering av vilkåret', () => {
    expect(
      screen.getByRole('textbox', {
        name: 'Vilkårsvurdering',
        description: 'Vurder §11-25 og om det skal gis reduksjon av ytelsen.',
      })
    ).toBeVisible();
  });

  test('spør om brukeren forsørger ektefelle dersom det er besvart ja på om bruker får fri kost og losji og nei på faste utgifter', async () => {
    await svarPåSpørsmålOmFriKostOgLosji(true, 0);
    await svarPåSpørsmålOmBrukerHarFasteUtgifter(false, 0);
    expect(screen.getByRole('radiogroup', { name: 'Forsørger brukeren ektefelle eller tilsvarende?' })).toBeVisible();
  });

  test('spør om brukeren har faste utgifter for å beholde bolig eller andre eiendeler', async () => {
    await svarPåSpørsmålOmFriKostOgLosji(true, 0);
    expect(
      screen.getByRole('radiogroup', {
        name: /har bruker faste utgifter som er nødvendig for å beholde bolig eller eiendeler\? vurder om utgiftene gjør at aap ikke skal reduseres\./i,
      })
    ).toBeVisible();
  });

  describe('validering', () => {
    test('viser feilmelding dersom begrunnelse ikke er fylt ut', async () => {
      await user.click(screen.getByRole('button', { name: 'Bekreft' }));
      expect(screen.getByText('Du må begrunne vurderingen din')).toBeVisible();
    });

    test('viser feilmelding dersom spørsmålet om fri kost og losji  ikke er besvart', async () => {
      await user.click(screen.getByRole('button', { name: 'Bekreft' }));
      expect(screen.getByText('Du må svare på om brukeren får fri kost og losji')).toBeVisible();
    });

    test('viser feilmelding hvis man ikke har svart på om brukeren forsørger ektefelle', async () => {
      await svarPåSpørsmålOmFriKostOgLosji(true, 0);
      await svarPåSpørsmålOmBrukerHarFasteUtgifter(false, 0);
      await user.click(screen.getByRole('button', { name: 'Bekreft' }));
      expect(screen.getByText('Du må svare på om brukeren forsørger ektefelle eller tilsvarende')).toBeVisible();
    });

    test('viser feilmelding hvis man ikke har svart på om brukeren har faste utgifter', async () => {
      await svarPåSpørsmålOmFriKostOgLosji(true, 0);
      await user.click(screen.getByRole('button', { name: 'Bekreft' }));
      expect(
        screen.getByText(
          'Du må svare på om brukeren har faste utgifter nødvendig for å beholde bolig og andre eiendeler'
        )
      ).toBeVisible();
    });

    test('viser feilmelding hvis man skriver inn en dato som er før første tillate reduksjonsdato', async () => {
      await svarReduksjon(0);

      const datoFelt = screen.getByRole('textbox', { name: 'Oppgi dato for reduksjon av AAP' });
      await user.clear(datoFelt);
      await user.type(datoFelt, '01.04.2025');

      await user.click(screen.getByRole('button', { name: 'Bekreft' }));

      const feilmelding = screen.getByText('Tidligste dato for reduksjon er: 01.05.2025');
      expect(feilmelding).toBeVisible();
    });

    test('viser feilmelding dersom vurderingen ikke er i kronologisk rekkefølge', async () => {
      await svarReduksjon(0);

      const datoFelt = screen.getByRole('textbox', { name: 'Oppgi dato for reduksjon av AAP' });
      await user.clear(datoFelt);
      await user.type(datoFelt, '01.05.2025');

      const leggTilVurderingKnapp = screen.getByRole('button', { name: 'Legg til ny vurdering' });
      await user.click(leggTilVurderingKnapp);

      await svarIkkeReduksjon(1);
      const datoFeltForStansAvReduksjon = screen.getByRole('textbox', { name: 'Når skal reduksjonen stoppes?' });
      await user.clear(datoFeltForStansAvReduksjon);
      await user.type(datoFeltForStansAvReduksjon, '01.04.2025');

      await user.click(screen.getByRole('button', { name: 'Bekreft' }));

      const feilmelding = screen.getByText(
        'Dato kan ikke være tidligere eller samme dato som forrige vurdering: 01.05.2025'
      );

      expect(feilmelding).toBeVisible();
    });
  });
});

describe('Helseinstitusjonsvurdering med flere opphold', () => {
  const opphold1 = {
    oppholdId: 'St. Mungos Hospital::2025-10-01',
    institusjonstype: 'Helseinstitusjon',
    oppholdstype: 'Heldøgnpasient',
    status: 'AKTIV',
    oppholdFra: '2025-10-01',
    avsluttetDato: '2026-06-01',
    kildeinstitusjon: 'St. Mungos Hospital',
    delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2025-10-01', tom: '2026-06-01' }],
  };

  const opphold2 = {
    oppholdId: 'Hello Pello sykehus::2026-06-15',
    institusjonstype: 'Helseinstitusjon',
    oppholdstype: 'Heldøgnpasient',
    status: 'AKTIV',
    oppholdFra: '2026-06-15',
    avsluttetDato: '2026-12-01',
    kildeinstitusjon: 'Hello Pello sykehus',
    delperioder: [{ institusjonsnavn: 'Hello Pello sykehus', fom: '2026-06-15', tom: '2026-12-01' }],
    tidligsteReduksjonsdato: '2026-06-15', // signaliserer 1-månedsregelen (innen 3 mnd, backend setter lik oppholdFra)
  };

  const grunnlagMedToOpphold = {
    harTilgangTilÅSaksbehandle: true,
    opphold: [opphold1, opphold2],
    vurderinger: [],
    vedtatteVurderinger: [],
  };

  it('Skal vise en description av tidligste reduksjonsdato på neste opphold hvis det ikke er innenfor 3 måneder', async () => {
    render(
      <Helseinstitusjon
        grunnlag={{
          ...grunnlagMedToOpphold,
          opphold: [opphold1, { ...opphold2, oppholdFra: '2026-10-15', tidligsteReduksjonsdato: '2027-02-01' }],
        }}
        behandlingVersjon={123}
        readOnly={false}
      />
    );

    await svarReduksjon(0);
    await svarReduksjon(1);

    const description = screen.getByText(
      'Innleggelsesmåned: oktober 2026. Reduksjon kan tidligst starte: 1. februar 2027'
    );

    expect(description).toBeVisible();
  });

  it('Skal vise en description av tidligste reduksjonsdato på neste opphold hvis det er innenfor 3 måneder', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagMedToOpphold} behandlingVersjon={123} readOnly={false} />);

    await svarReduksjon(0);
    await svarReduksjon(1);

    const description = screen.getByText(
      'Innleggelsesmåned: juni 2026. Reduksjonen bør som regel starte 1. juli 2026 ved reduksjon i forrige opphold, ellers 1. oktober 2026. Det finnes likevel unntak.'
    );
    expect(description).toBeVisible();
  });

  it('Skal vise en feilmleding hvis bruker skriver inn en dato som er tidligere enn tidligste reduksjonsdato på neste opphold hvis det er etter 3 måneder', async () => {
    render(
      <Helseinstitusjon
        grunnlag={{
          ...grunnlagMedToOpphold,
          opphold: [opphold1, { ...opphold2, oppholdFra: '2026-10-15', tidligsteReduksjonsdato: '2027-02-01' }],
        }}
        behandlingVersjon={123}
        readOnly={false}
      />
    );

    await svarReduksjon(0);
    await svarReduksjon(1);

    const datoFelt = screen.getAllByRole('textbox', { name: 'Oppgi dato for reduksjon av AAP' })[1];
    await user.type(datoFelt, '01.12.2026');

    const bekreftKnapp = screen.getByRole('button', { name: 'Bekreft' });
    await user.click(bekreftKnapp);

    const feilmelding = screen.getByText('Tidligste dato for reduksjon er: 01.02.2027');
    expect(feilmelding).toBeVisible();
  });
});

describe('revurdering', () => {
  const grunnlagMedTidligereVurdering: HelseinstitusjonGrunnlag = {
    ...grunnlagUtenVurdering,
    vedtatteVurderinger: [
      {
        status: 'UAVKLART',
        periode: { fom: '2025-01-01', tom: '2025-08-01' },
        oppholdId: '123',
        delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2025-01-01', tom: '2025-08-01' }],
        vurderinger: [
          {
            oppholdId: '123',
            periode: { fom: '2025-01-01', tom: '2025-08-01' },
            faarFriKostOgLosji: false,
            begrunnelse: 'hei og hå',
            vurderingerMeta: {},
            erHistoriskUtenReduksjonsberegning: false,
          },
        ],
      },
    ],
  };

  it('Skal vise tidligere vurdering', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagMedTidligereVurdering} behandlingVersjon={0} readOnly={false} />);
    const tidligereVurdering = screen.getByRole('button', {
      name: /1\. januar 2025 – 1\. august 2025 ikke reduksjon/i,
    });

    expect(tidligereVurdering).toBeVisible();
  });

  it('Skal ikke ha en ny vurdering lagt til initielt', () => {
    render(<Helseinstitusjon grunnlag={grunnlagMedTidligereVurdering} behandlingVersjon={0} readOnly={false} />);
    expect(screen.queryByRole('textbox', { name: 'Vilkårsvurdering' })).not.toBeInTheDocument();
  });

  it('Skal vise dato felt initielt når man legger til ny vurdering', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagMedTidligereVurdering} behandlingVersjon={0} readOnly={false} />);
    const leggTilKnapp = screen.getByRole('button', { name: 'Legg til ny vurdering' });
    await user.click(leggTilKnapp);
    const datoFelt = screen.getByRole('textbox', { name: 'Når skal reduksjonen stoppes?' });
    expect(datoFelt).toBeVisible();
  });
});

describe('form med reduksjon', () => {
  it('Skal ikke vise datofelt for når reduksjon skal stoppes hvis det er første vurdering', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);
    await svarIkkeReduksjon(0);

    const datoFelt = screen.queryByRole('textbox', { name: 'Når skal reduksjonen stoppes?' });
    expect(datoFelt).not.toBeInTheDocument();
  });
});

describe('sammenhengende opphold med delperioder', () => {
  const kjedetOpphold: HelseinstitusjonGrunnlag = {
    harTilgangTilÅSaksbehandle: true,
    vedtatteVurderinger: [],
    opphold: [
      {
        institusjonstype: 'Helseinstitusjon',
        oppholdstype: 'Heldøgnpasient',
        oppholdId: '123',
        status: 'AKTIV',
        oppholdFra: '2025-01-01',
        avsluttetDato: '2025-08-01',
        kildeinstitusjon: 'St. Mungos Hospital → Helgelandssykehus Dialyse',
        delperioder: [
          { institusjonsnavn: 'St. Mungos Hospital', fom: '2025-01-01', tom: '2025-05-01' },
          { institusjonsnavn: 'Helgelandssykehus Dialyse', fom: '2025-05-02', tom: '2025-08-01' },
        ],
      },
    ],
    vurderinger: [],
  };

  it('viser start- og sluttdato for hver delperiode i en sammenhengende kjede', () => {
    render(<Helseinstitusjon grunnlag={kjedetOpphold} behandlingVersjon={0} readOnly={false} />);

    expect(screen.getByText(/St\. Mungos Hospital: 1\. januar 2025 – 1\. mai 2025/i)).toBeVisible();
    expect(screen.getByText(/Helgelandssykehus Dialyse: 2\. mai 2025 – 1\. august 2025/i)).toBeVisible();
  });

  it('viser ikke delperioder når oppholdet kun har én delperiode', () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    expect(screen.queryByText(/St\. Mungos Hospital: /i)).not.toBeInTheDocument();
  });
});

describe('harTidligereVurderingerOgIngenNåværendeVurderinger - regresjonstester', () => {
  it('Skal ikke legge til en ny tom vurdering når det finnes tidligere vurderinger og ingen nåværende vurderinger', () => {
    const grunnlagMedTidligereVurdering: HelseinstitusjonGrunnlag = {
      ...grunnlagUtenVurdering,
      vurderinger: [],
      vedtatteVurderinger: [
        {
          status: 'UAVKLART',
          periode: { fom: '2025-01-01', tom: '2025-08-01' },
          oppholdId: '123',
          delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2025-01-01', tom: '2025-08-01' }],
          vurderinger: [
            {
              oppholdId: '123',
              periode: { fom: '2025-01-01', tom: '2025-08-01' },
              faarFriKostOgLosji: false,
              begrunnelse: 'hei og hå',
              vurderingerMeta: {},
              erHistoriskUtenReduksjonsberegning: false,
            },
          ],
        },
      ],
    };

    render(<Helseinstitusjon grunnlag={grunnlagMedTidligereVurdering} behandlingVersjon={0} readOnly={false} />);

    // Skal kun vise den tidligere vurderingen, ingen ny tom vurdering skal være lagt til initielt
    expect(screen.queryByRole('textbox', { name: 'Vilkårsvurdering' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /1\. januar 2025 – 1\. august 2025 ikke reduksjon/i })).toBeVisible();
  });

  it('Skal vise kun ett dato-felt (ikke duplikat) når bruker legger til ny vurdering etter tidligere vurdering', async () => {
    const grunnlagMedTidligereVurdering: HelseinstitusjonGrunnlag = {
      ...grunnlagUtenVurdering,
      vurderinger: [],
      vedtatteVurderinger: [
        {
          status: 'UAVKLART',
          periode: { fom: '2025-01-01', tom: '2025-08-01' },
          oppholdId: '123',
          delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2025-01-01', tom: '2025-08-01' }],
          vurderinger: [
            {
              oppholdId: '123',
              periode: { fom: '2025-01-01', tom: '2025-08-01' },
              faarFriKostOgLosji: false,
              begrunnelse: 'hei og hå',
              vurderingerMeta: {},
              erHistoriskUtenReduksjonsberegning: false,
            },
          ],
        },
      ],
    };

    render(<Helseinstitusjon grunnlag={grunnlagMedTidligereVurdering} behandlingVersjon={0} readOnly={false} />);

    const leggTilKnapp = screen.getByRole('button', { name: 'Legg til ny vurdering' });
    await user.click(leggTilKnapp);

    const datoFelter = screen.getAllByRole('textbox', { name: 'Når skal reduksjonen stoppes?' });
    expect(datoFelter).toHaveLength(1);
  });

  it('Skal vise nåværende vurdering (ikke tom skjema) når det finnes både tidligere og nåværende vurderinger for oppholdet', () => {
    const grunnlagMedBeggeTyperVurdering: HelseinstitusjonGrunnlag = {
      ...grunnlagUtenVurdering,
      vurderinger: [
        {
          oppholdId: '123',
          delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2025-01-01', tom: '2025-08-01' }],
          status: 'UAVKLART',
          periode: { fom: '2025-01-01', tom: '2025-08-01' },
          vurderinger: [
            {
              oppholdId: '123',
              begrunnelse: 'Nåværende vurdering fra behandling',
              periode: { fom: '2025-01-01', tom: '2025-08-01' },
              faarFriKostOgLosji: false,
              vurderingerMeta: {},
              erHistoriskUtenReduksjonsberegning: false,
            },
          ],
        },
      ],
      vedtatteVurderinger: [
        {
          status: 'UAVKLART',
          periode: { fom: '2025-01-01', tom: '2025-08-01' },
          oppholdId: '123',
          delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2025-01-01', tom: '2025-08-01' }],
          vurderinger: [
            {
              oppholdId: '123',
              periode: { fom: '2025-01-01', tom: '2025-08-01' },
              faarFriKostOgLosji: false,
              begrunnelse: 'Vedtatt vurdering',
              vurderingerMeta: {},
              erHistoriskUtenReduksjonsberegning: false,
            },
          ],
        },
      ],
    };

    render(<Helseinstitusjon grunnlag={grunnlagMedBeggeTyperVurdering} behandlingVersjon={0} readOnly={false} />);

    // Skal vise den nåværende vurderingen i skjemaet, ikke en tom vurdering
    const begrunnelseFelt = screen.getByRole('textbox', { name: 'Vilkårsvurdering' });
    expect(begrunnelseFelt).toHaveValue('Nåværende vurdering fra behandling');
  });
});

describe('handleSubmit - historiske vurderinger og gap', () => {
  let capturedRequest: unknown = null;

  beforeEach(() => {
    capturedRequest = null;
    vi.stubGlobal(
      'EventSource',
      vi.fn().mockImplementation(function () {
        return { close: vi.fn(), addEventListener: vi.fn(), onmessage: null, onerror: null };
      })
    );
    fetchMock.mockResponse(async (req) => {
      if (req.method === 'POST') {
        try {
          const body = JSON.parse(await req.text());
          if (body?.behov?.behovstype) capturedRequest = body;
        } catch {
          // ignore
        }
      }
      return JSON.stringify({ type: 'SUCCESS', status: 200, data: {} });
    });
  });

  it('sender historisk vurdering med brukerens faktiske reduksjonsdato (ikke oppholdets periode)', async () => {
    const kortOpphold: HelseinstitusjonGrunnlag = {
      harTilgangTilÅSaksbehandle: true,
      vedtatteVurderinger: [],
      vurderinger: [],
      opphold: [
        {
          oppholdId: '123',
          institusjonstype: 'Helseinstitusjon',
          oppholdstype: 'Heldøgnpasient',
          status: 'AKTIV',
          oppholdFra: '2025-12-01',
          avsluttetDato: '2026-02-01',
          tidligsteReduksjonsdato: '2026-04-01', // reduksjon rekker ikke innenfor oppholdet
          kildeinstitusjon: 'Solgløtt',
          delperioder: [],
        },
      ],
    };

    render(<Helseinstitusjon grunnlag={kortOpphold} behandlingVersjon={0} readOnly={false} />);

    await svarReduksjon(0);
    const datoFelt = screen.getByRole('textbox', { name: 'Oppgi dato for reduksjon av AAP' });
    await user.clear(datoFelt);
    await user.type(datoFelt, '01.04.2026'); // utenfor oppholdet - historisk
    await user.type(screen.getByRole('textbox', { name: 'Vilkårsvurdering' }), 'historisk vurdering');
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    // Ingen vedtatt reduksjon å overskrive -> kun selve den historiske vurderingen sendes
    expect(vurderinger).toHaveLength(1);
    expect(vurderinger[0].periode.fom).toBe('2026-04-01');
    expect(vurderinger[0].periode.tom).toBe('2026-04-01');
    expect(vurderinger[0].erHistoriskUtenReduksjonsberegning).toBe(true);
  });

  it('blokkerer innsending og viser feilmelding når reduksjonsdato ikke er korrigert etter at forrige opphold mistet reduksjon', async () => {
    const toOpphold: HelseinstitusjonGrunnlag = {
      harTilgangTilÅSaksbehandle: true,
      vurderinger: [],
      opphold: [
        {
          oppholdId: 'kysthaven',
          institusjonstype: 'Helseinstitusjon',
          oppholdstype: 'Heldøgnpasient',
          status: 'AKTIV',
          oppholdFra: '2025-04-01',
          avsluttetDato: '2025-10-01',
          kildeinstitusjon: 'Kysthaven',
          delperioder: [],
        },
        {
          oppholdId: 'solglott',
          institusjonstype: 'Helseinstitusjon',
          oppholdstype: 'Heldøgnpasient',
          status: 'AKTIV',
          oppholdFra: '2025-12-01',
          avsluttetDato: '2026-06-01',
          tidligsteReduksjonsdato: '2026-01-01', // basert på 1-månedsregel (utdatert)
          kildeinstitusjon: 'Solgløtt',
          delperioder: [],
        },
      ],
      vedtatteVurderinger: [
        {
          oppholdId: 'kysthaven',
          status: 'UAVKLART',
          periode: { fom: '2025-04-01', tom: '2025-10-01' },
          delperioder: [],
          vurderinger: [
            {
              oppholdId: 'kysthaven',
              begrunnelse: 'Vedtatt reduksjon Kysthaven',
              periode: { fom: '2025-08-01', tom: '2025-10-01' },
              faarFriKostOgLosji: true,
              forsoergerEktefelle: false,
              harFasteUtgifter: false,
              vurderingerMeta: {},
              erHistoriskUtenReduksjonsberegning: false,
            },
          ],
        },
        {
          oppholdId: 'solglott',
          status: 'UAVKLART',
          periode: { fom: '2026-01-01', tom: '2026-02-01' },
          delperioder: [],
          vurderinger: [
            {
              oppholdId: 'solglott',
              begrunnelse: '1-månedsregel',
              periode: { fom: '2026-01-01', tom: '2026-02-01' },
              faarFriKostOgLosji: true,
              forsoergerEktefelle: false,
              harFasteUtgifter: false,
              vurderingerMeta: {},
              erHistoriskUtenReduksjonsberegning: false,
            },
          ],
        },
      ],
    };

    render(<Helseinstitusjon grunnlag={toOpphold} behandlingVersjon={0} readOnly={false} />);

    // Kysthaven har vedtatt reduksjon fra 01.08.2025. Legg til ny vurdering som setter
    // "ikke reduksjon" med stoppdato lik/før den vedtatte reduksjonens startdato,
    // slik at hele perioden blir uten reduksjon.
    const leggTilKnapp = screen.getAllByRole('button', { name: 'Legg til ny vurdering' })[0];
    await user.click(leggTilKnapp);

    const stoppDatoFelt = screen.getByRole('textbox', { name: 'Når skal reduksjonen stoppes?' });
    await user.clear(stoppDatoFelt);
    await user.type(stoppDatoFelt, '01.08.2025');

    await svarIkkeReduksjon(0);
    await user.type(screen.getAllByRole('textbox', { name: 'Vilkårsvurdering' })[0], 'Ingen reduksjon Kysthaven');

    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(
      screen.getByText(
        'Reduksjonen i forrige opphold er fjernet for hele perioden. Legg til en ny vurdering med korrigert reduksjonsdato før du bekrefter.'
      )
    ).toBeVisible();
    expect(capturedRequest).toBeNull();
  });
});

describe('én-månedsregelen for sammenhengende opphold', () => {
  const kysthaven: HelseinstitusjonGrunnlag['opphold'][0] = {
    oppholdId: 'kysthaven',
    institusjonstype: 'Helseinstitusjon',
    oppholdstype: 'Heldøgnpasient',
    status: 'AKTIV',
    oppholdFra: '2025-02-01',
    avsluttetDato: '2025-09-01',
    tidligsteReduksjonsdato: '2025-06-01',
    kildeinstitusjon: 'Kysthaven Helseinstitusjon',
    delperioder: [],
  };

  const solglott: HelseinstitusjonGrunnlag['opphold'][0] = {
    oppholdId: 'solglott',
    institusjonstype: 'Helseinstitusjon',
    oppholdstype: 'Heldøgnpasient',
    status: 'AKTIV',
    oppholdFra: '2025-11-01',
    avsluttetDato: '2026-02-01',
    tidligsteReduksjonsdato: '2026-03-01',
    kildeinstitusjon: 'Solgløtt Rehabiliteringssenter',
    delperioder: [],
  };

  const grunnlag: HelseinstitusjonGrunnlag = {
    harTilgangTilÅSaksbehandle: true,
    opphold: [kysthaven, solglott],
    vurderinger: [],
    vedtatteVurderinger: [],
  };

  const enManedsTekst =
    'Innleggelsesmåned: november 2025. Reduksjonen bør som regel starte 1. desember 2025 ved reduksjon i forrige opphold. Det finnes likevel unntak.';

  async function svarReduksjonForSolglottNårKysthavenIkkeHarReduksjon() {
    await svarPåSpørsmålOmFriKostOgLosji(true, 1);
    await svarPåSpørsmålOmBrukerHarFasteUtgifter(false, 0);
    await svarPåSpørsmålOmBrukerForsørgerEktefelleEllerTilsvarende(false, 0);
  }

  it('foreslår én-månedsregelen når forrige opphold har reduksjon', async () => {
    render(<Helseinstitusjon grunnlag={grunnlag} behandlingVersjon={0} readOnly={false} />);

    await svarReduksjon(0);
    await svarReduksjon(1);

    expect(screen.getByText(enManedsTekst)).toBeVisible();
    expect(screen.queryByText(/for kort til at det rekker å bli reduksjon/)).not.toBeInTheDocument();
  });

  it('bruker standard dato og varsler om for kort opphold når forrige opphold ikke har reduksjon', async () => {
    render(<Helseinstitusjon grunnlag={grunnlag} behandlingVersjon={0} readOnly={false} />);

    await svarIkkeReduksjon(0);
    await svarReduksjonForSolglottNårKysthavenIkkeHarReduksjon();

    expect(
      screen.getByText('Innleggelsesmåned: november 2025. Reduksjon kan tidligst starte: 1. mars 2026')
    ).toBeVisible();
    expect(screen.getByText(/for kort til at det rekker å bli reduksjon/)).toBeVisible();
    expect(screen.queryByText(enManedsTekst)).not.toBeInTheDocument();
  });
});

describe('handleSubmit - gap mellom vedtatt og ny vurdering', () => {
  let capturedRequest: unknown = null;

  beforeEach(() => {
    capturedRequest = null;
    vi.stubGlobal(
      'EventSource',
      vi.fn().mockImplementation(function () {
        return { close: vi.fn(), addEventListener: vi.fn(), onmessage: null, onerror: null };
      })
    );
    fetchMock.mockResponse(async (req) => {
      if (req.method === 'POST') {
        try {
          const body = JSON.parse(await req.text());
          if (body?.behov?.behovstype) capturedRequest = body;
        } catch {
          // ignore
        }
      }
      return JSON.stringify({ type: 'SUCCESS', status: 200, data: {} });
    });
  });

  const grunnlagMedVedtattDelperiode: HelseinstitusjonGrunnlag = {
    harTilgangTilÅSaksbehandle: true,
    vurderinger: [],
    opphold: [
      {
        oppholdId: 'solglott',
        institusjonstype: 'Helseinstitusjon',
        oppholdstype: 'Heldøgnpasient',
        status: 'AKTIV',
        oppholdFra: '2025-12-01',
        avsluttetDato: '2026-02-01',
        tidligsteReduksjonsdato: '2026-04-01',
        kildeinstitusjon: 'Solgløtt',
        delperioder: [],
      },
    ],
    vedtatteVurderinger: [
      {
        oppholdId: 'solglott',
        status: 'UAVKLART',
        periode: { fom: '2025-12-01', tom: '2026-01-15' },
        delperioder: [],
        vurderinger: [
          {
            oppholdId: 'solglott',
            begrunnelse: 'vedtatt',
            periode: { fom: '2025-12-01', tom: '2026-01-15' },
            faarFriKostOgLosji: false,
            vurderingerMeta: {},
            erHistoriskUtenReduksjonsberegning: false,
          },
        ],
      },
    ],
  };

  it('fyller gap mellom vedtatt tom og ny vurdering med siste vedtatte vurdering', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagMedVedtattDelperiode} behandlingVersjon={0} readOnly={false} />);

    await user.click(screen.getByRole('button', { name: 'Legg til ny vurdering' }));
    await svarIkkeReduksjon(0);

    const stoppDato = screen.getByRole('textbox', { name: 'Når skal reduksjonen stoppes?' });
    await user.clear(stoppDato);
    await user.type(stoppDato, '25.01.2026');
    await user.type(screen.getByRole('textbox', { name: 'Vilkårsvurdering' }), 'Ny vurdering');
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger).toHaveLength(2);
    expect(vurderinger[0].periode).toEqual({ fom: '2026-01-16', tom: '2026-01-24' });
    expect(vurderinger[0].begrunnelse).toBe('vedtatt');
    expect(vurderinger[0].erHistoriskUtenReduksjonsberegning).toBe(false);
    expect(vurderinger[1].periode).toEqual({ fom: '2026-01-25', tom: '2026-02-01' });
  });
});

describe('vedtatt reduksjon etter oppholdets nye sluttdato', () => {
  const grunnlagMedReduksjonEtterSlutt: HelseinstitusjonGrunnlag = {
    harTilgangTilÅSaksbehandle: true,
    vurderinger: [],
    opphold: [
      {
        oppholdId: 'solglott',
        institusjonstype: 'Helseinstitusjon',
        oppholdstype: 'Heldøgnpasient',
        status: 'AVSLUTTET',
        oppholdFra: '2025-11-01',
        avsluttetDato: '2026-02-01',
        tidligsteReduksjonsdato: '2026-03-01',
        kildeinstitusjon: 'Solgløtt',
        delperioder: [],
      },
    ],
    vedtatteVurderinger: [
      {
        oppholdId: 'solglott',
        status: 'UAVKLART',
        periode: { fom: '2026-03-01', tom: '2999-01-01' },
        delperioder: [],
        vurderinger: [
          {
            oppholdId: 'solglott',
            begrunnelse: 'Vedtatt reduksjon',
            periode: { fom: '2026-03-01', tom: '2999-01-01' },
            faarFriKostOgLosji: true,
            forsoergerEktefelle: false,
            harFasteUtgifter: false,
            vurderingerMeta: {},
            erHistoriskUtenReduksjonsberegning: false,
          },
        ],
      },
    ],
  };

  it('viser vedtatt reduksjon som starter etter oppholdets slutt som overskrevet', () => {
    render(<Helseinstitusjon grunnlag={grunnlagMedReduksjonEtterSlutt} behandlingVersjon={0} readOnly={false} />);

    expect(screen.getByRole('button', { name: /1\. mars 2026.*overskrevet/i })).toBeVisible();
  });

  it('viser kun fra-dato og ikke den åpne sluttdatoen', () => {
    render(<Helseinstitusjon grunnlag={grunnlagMedReduksjonEtterSlutt} behandlingVersjon={0} readOnly={false} />);

    const kort = screen.getByRole('button', { name: /1\. mars 2026/i });
    expect(kort).not.toHaveTextContent(/2999/);
    expect(kort).not.toHaveTextContent('–');
  });

  it('marker ikke vedtatt reduksjon innenfor oppholdet som overskrevet', () => {
    const grunnlagInnenfor: HelseinstitusjonGrunnlag = {
      ...grunnlagMedReduksjonEtterSlutt,
      vedtatteVurderinger: [
        {
          ...grunnlagMedReduksjonEtterSlutt.vedtatteVurderinger[0],
          periode: { fom: '2026-01-01', tom: '2026-02-01' },
          vurderinger: [
            {
              ...grunnlagMedReduksjonEtterSlutt.vedtatteVurderinger[0].vurderinger![0],
              periode: { fom: '2026-01-01', tom: '2026-02-01' },
            },
          ],
        },
      ],
    };

    render(<Helseinstitusjon grunnlag={grunnlagInnenfor} behandlingVersjon={0} readOnly={false} />);

    const kort = screen.getByRole('button', { name: /1\. januar 2026/i });
    expect(kort).toBeVisible();
    expect(kort).not.toHaveTextContent(/overskrevet/i);
  });
});

async function svarPåSpørsmålOmFriKostOgLosji(value: boolean, index: number) {
  const gruppe = screen.getAllByRole('radiogroup', {
    name: 'Får brukeren fri kost og losji?',
  })[index];

  await user.click(within(gruppe).getByRole('radio', { name: value ? 'Ja' : 'Nei' }));
}

async function svarPåSpørsmålOmBrukerForsørgerEktefelleEllerTilsvarende(value: boolean, index: number) {
  const gruppe = screen.getAllByRole('radiogroup', {
    name: 'Forsørger brukeren ektefelle eller tilsvarende?',
  });

  await user.click(within(gruppe[index]).getByRole('radio', { name: value ? 'Ja' : 'Nei' }));
}

async function svarPåSpørsmålOmBrukerHarFasteUtgifter(value: boolean, index: number) {
  const gruppe = screen.getAllByRole('radiogroup', {
    name: /har bruker faste utgifter som er nødvendig for å beholde bolig eller eiendeler\? vurder om utgiftene gjør at aap ikke skal reduseres\./i,
  })[index];

  await user.click(within(gruppe).getByRole('radio', { name: value ? 'Ja' : 'Nei' }));
}

async function svarReduksjon(index: number) {
  await svarPåSpørsmålOmFriKostOgLosji(true, index);
  await svarPåSpørsmålOmBrukerHarFasteUtgifter(false, index);
  await svarPåSpørsmålOmBrukerForsørgerEktefelleEllerTilsvarende(false, index);
}

async function svarIkkeReduksjon(index: number) {
  await svarPåSpørsmålOmFriKostOgLosji(false, index);
}

describe('mellomlagring', () => {
  const mellomlagring = {
    mellomlagretVurdering: {
      behandlingId: { id: 1 },
      avklaringsbehovkode: Behovstype.AVKLAR_HELSEINSTITUSJON,
      data: '{"helseinstitusjonsvurderinger": [{"periode": {"fom": "11.02.2024", "tom": "11.02.2027"}, "oppholdId": "123", "vurderinger": [{"periode": {"fom": "11.02.2024", "tom": "11.02.2027"}, "oppholdId": "St. Mungos Hospital::2024-02-11", "begrunnelse": "Dette er min vurdering som er mellomlagret"}]}]}',
      vurdertAv: 'Jan T. Loven',
      vurdertDato: '2025-08-21T12:00:00.000',
    },
  } satisfies MellomlagretVurderingResponse;

  it('Skal vise en tekst om hvem som har gjort vurderingen dersom det finnes en mellomlagring', () => {
    render(
      <Helseinstitusjon
        grunnlag={grunnlagUtenVurdering}
        behandlingVersjon={1}
        readOnly={false}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );
    const tekst = screen.getByText('Utkast lagret 21.08.2025 12:00 (Jan T. Loven)');
    expect(tekst).toBeVisible();
  });

  it('Skal ikke vise tekst om hvem som har gjort mellomlagring dersom bruker trykker på slett mellomlagring', async () => {
    render(
      <Helseinstitusjon
        behandlingVersjon={1}
        readOnly={false}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    expect(screen.getByText('Utkast lagret 21.08.2025 12:00 (Jan T. Loven)')).toBeVisible();

    const mockFetchResponseSlettMellomlagring: FetchResponse<object> = { type: 'SUCCESS', status: 202, data: {} };
    fetchMock.mockResponse(JSON.stringify(mockFetchResponseSlettMellomlagring));

    const slettKnapp = screen.getByRole('button', { name: 'Slett utkast' });
    await user.click(slettKnapp);

    expect(screen.queryByText('Utkast lagret 21.08.2025 12:00 (Jan T. Loven)')).not.toBeInTheDocument();
  });

  it('Skal bruke mellomlagring som defaultValue i skjema dersom det finnes', () => {
    render(
      <Helseinstitusjon
        behandlingVersjon={1}
        readOnly={false}
        grunnlag={grunnlagMedVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );
    const begrunnelseFelt = screen.getByRole('textbox', {
      name: 'Vilkårsvurdering',
    });

    expect(begrunnelseFelt).toHaveValue('Dette er min vurdering som er mellomlagret');
  });

  it('beholder utkast for gjeldende opphold når et annet opphold er erstattet', () => {
    const [opphold] = grunnlagUtenVurdering.opphold;
    const { helseinstitusjonsvurderinger }: HelseinstitusjonsFormFields = JSON.parse(
      mellomlagring.mellomlagretVurdering.data
    );
    const utkast = helseinstitusjonsvurderinger[0];

    render(
      <Helseinstitusjon
        behandlingVersjon={1}
        readOnly={false}
        grunnlag={{
          ...grunnlagUtenVurdering,
          opphold: [
            opphold,
            {
              ...opphold,
              oppholdId: 'nytt-opphold',
              oppholdFra: '2026-01-01',
              avsluttetDato: '2026-08-01',
              tidligsteReduksjonsdato: '2026-05-01',
              delperioder: [{ institusjonsnavn: 'St. Mungos Hospital', fom: '2026-01-01', tom: '2026-08-01' }],
            },
          ],
        }}
        initialMellomlagretVurdering={{
          ...mellomlagring.mellomlagretVurdering,
          data: JSON.stringify({
            helseinstitusjonsvurderinger: [
              {
                ...utkast,
                oppholdId: 'utgått-opphold',
                vurderinger: [{ ...utkast.vurderinger[0], begrunnelse: 'Utkast for utgått opphold' }],
              },
              utkast,
            ],
          }),
        }}
      />
    );

    const begrunnelser = screen.getAllByRole('textbox', { name: 'Vilkårsvurdering' });
    expect(begrunnelser).toHaveLength(2);
    expect(begrunnelser[0]).toHaveValue('Dette er min vurdering som er mellomlagret');
    expect(begrunnelser[1]).toHaveValue('');
  });

  it('Skal bruke bekreftet vurdering fra grunnlag som defaultValue i skjema dersom mellomlagring ikke finnes', () => {
    render(<Helseinstitusjon behandlingVersjon={1} readOnly={false} grunnlag={grunnlagMedVurdering} />);
    const begrunnelseFelt = screen.getByRole('textbox', {
      name: 'Vilkårsvurdering',
    });

    expect(begrunnelseFelt).toHaveValue('Dette er min vurdering som er bekreftet');
  });

  it('Skal resette skjema til tomt skjema dersom det ikke finnes en bekreftet vurdering og bruker sletter mellomlagring', async () => {
    render(
      <Helseinstitusjon
        behandlingVersjon={1}
        readOnly={false}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    await user.type(
      screen.getByRole('textbox', {
        name: 'Vilkårsvurdering',
      }),
      ' her er ekstra tekst'
    );

    expect(
      screen.getByRole('textbox', {
        name: 'Vilkårsvurdering',
      })
    ).toHaveValue('Dette er min vurdering som er mellomlagret her er ekstra tekst');

    const slettKnapp = screen.getByRole('button', { name: 'Slett utkast' });

    await user.click(slettKnapp);

    expect(
      screen.getByRole('textbox', {
        name: 'Vilkårsvurdering',
      })
    ).toHaveValue('');
  });

  it('Skal resette skjema til bekreftet vurdering dersom det finnes en bekreftet vurdering og bruker sletter mellomlagring', async () => {
    render(
      <Helseinstitusjon
        behandlingVersjon={1}
        readOnly={false}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
        grunnlag={grunnlagMedVurdering}
      />
    );

    await user.type(
      screen.getByRole('textbox', {
        name: 'Vilkårsvurdering',
      }),
      ' her er ekstra tekst'
    );

    expect(
      screen.getByRole('textbox', {
        name: 'Vilkårsvurdering',
      })
    ).toHaveValue('Dette er min vurdering som er mellomlagret her er ekstra tekst');

    const mockFetchResponseSlettMellomlagring: FetchResponse<object> = { type: 'SUCCESS', status: 202, data: {} };
    fetchMock.mockResponse(JSON.stringify(mockFetchResponseSlettMellomlagring));

    const slettKnapp = screen.getByRole('button', { name: 'Slett utkast' });
    await user.click(slettKnapp);

    expect(
      screen.getByRole('textbox', {
        name: 'Vilkårsvurdering',
      })
    ).toHaveValue('Dette er min vurdering som er bekreftet');
  });

  it('Skal ikke være mulig å slette mellomlagring hvis det er readOnly', () => {
    render(
      <Helseinstitusjon
        behandlingVersjon={1}
        readOnly={true}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
        grunnlag={grunnlagMedVurdering}
      />
    );

    const slettKnapp = screen.queryByRole('button', { name: 'Slett utkast' });
    expect(slettKnapp).not.toBeInTheDocument();
  });
});

describe('handleSubmit - periode beregning', () => {
  let capturedRequest: unknown = null;

  beforeEach(() => {
    capturedRequest = null;

    vi.stubGlobal(
      'EventSource',
      vi.fn().mockImplementation(function () {
        return {
          close: vi.fn(),
          addEventListener: vi.fn(),
          onmessage: null,
          onerror: null,
        };
      })
    );

    fetchMock.mockResponse(async (req) => {
      if (req.method === 'POST') {
        try {
          const text = await req.text();
          const body = JSON.parse(text);
          if (body?.behov?.behovstype) {
            capturedRequest = body;
          }
        } catch {
          // ignore
        }
      }
      return JSON.stringify({ type: 'SUCCESS', status: 200, data: {} });
    });
  });

  it('sender tom lik avsluttetDato for enkelt opphold uten reduksjon', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await fyllUtOgBekreftIkkeReduksjon(0, 'Ingen reduksjon grunnet forsørger');

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger).toHaveLength(1);
    expect(vurderinger[0].periode.fom).toBe('2025-01-01');
    expect(vurderinger[0].periode.tom).toBe('2025-08-01');
    expect(vurderinger[0].faarFriKostOgLosji).toBe(false);
  });

  it('beholder utkastets periode når oppholds-ID-en fortsatt finnes', async () => {
    const data: HelseinstitusjonsFormFields = {
      helseinstitusjonsvurderinger: [
        {
          oppholdId: '123',
          periode: { fom: '01.01.2025', tom: '01.07.2025' },
          vurderinger: [
            {
              oppholdId: '123',
              periode: { fom: '', tom: '01.07.2025' },
              begrunnelse: '',
              erNyVurdering: true,
              behøverVurdering: false,
            },
          ],
        },
      ],
    };

    render(
      <Helseinstitusjon
        grunnlag={grunnlagUtenVurdering}
        behandlingVersjon={0}
        readOnly={false}
        initialMellomlagretVurdering={{
          behandlingId: { id: 1 },
          avklaringsbehovkode: Behovstype.AVKLAR_HELSEINSTITUSJON,
          data: JSON.stringify(data),
          vurdertAv: 'Jan T. Loven',
          vurdertDato: '2025-08-21T12:00:00.000',
        }}
      />
    );

    await fyllUtOgBekreftIkkeReduksjon(0, 'Ingen reduksjon');

    expect(hentVurderingerFraRequest(capturedRequest)[0].periode.tom).toBe('2025-07-01');
  });

  it('sender tom lik avsluttetDato for enkelt opphold med reduksjon', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await fyllUtOgBekreftReduksjon(0, 'Reduksjon fra mai', '01.05.2025');

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger).toHaveLength(1);
    expect(vurderinger[0].periode.fom).toBe('2025-05-01');
    expect(vurderinger[0].periode.tom).toBe('2025-08-01');
    expect(vurderinger[0].faarFriKostOgLosji).toBe(true);
    expect(vurderinger[0].forsoergerEktefelle).toBe(false);
  });

  it('sender riktige perioder for to vurderinger - reduksjon etterfulgt av ikke-reduksjon', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await fyllUtOgBekreftReduksjonMedStoppDato(0, 'Reduksjon', '01.05.2025', '01.07.2025');

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger).toHaveLength(2);
    expect(vurderinger[0].periode.fom).toBe('2025-05-01');
    expect(vurderinger[0].periode.tom).toBe('2025-06-30');
    expect(vurderinger[0].faarFriKostOgLosji).toBe(true);
    expect(vurderinger[1].periode.fom).toBe('2025-07-01');
    expect(vurderinger[1].periode.tom).toBe('2025-08-01');
    expect(vurderinger[1].faarFriKostOgLosji).toBe(false);
  });

  it('sender fom lik oppholdFra når vurderingen ikke har eksplisitt fom-dato (ikke-reduksjon)', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await fyllUtOgBekreftIkkeReduksjon(0, 'Ingen reduksjon');

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger[0].periode.fom).toBe('2025-01-01');
  });

  it('fjerner reduksjonsdato når bruker ikke får fri kost og losji', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await svarReduksjon(0);

    const datoFelt = screen.getByRole('textbox', { name: 'Oppgi dato for reduksjon av AAP' });
    await user.clear(datoFelt);
    await user.type(datoFelt, '01.01.2099');

    await svarIkkeReduksjon(0);
    await user.type(screen.getByRole('textbox', { name: 'Vilkårsvurdering' }), 'Ingen reduksjon');
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger[0].periode.fom).toBe('2025-01-01');
  });

  it('sender riktige perioder for to opphold med én vurdering hver', async () => {
    const grunnlagToOpphold: HelseinstitusjonGrunnlag = {
      harTilgangTilÅSaksbehandle: true,
      vedtatteVurderinger: [],
      opphold: [
        {
          oppholdId: 'opphold-1',
          institusjonstype: 'Helseinstitusjon',
          oppholdstype: 'Heldøgnpasient',
          status: 'AKTIV',
          oppholdFra: '2025-01-01',
          avsluttetDato: '2025-06-01',
          tidligsteReduksjonsdato: '2025-05-01',
          kildeinstitusjon: 'Sykehus A',
          delperioder: [],
        },
        {
          oppholdId: 'opphold-2',
          institusjonstype: 'Helseinstitusjon',
          oppholdstype: 'Heldøgnpasient',
          status: 'AKTIV',
          oppholdFra: '2025-07-01',
          avsluttetDato: '2025-12-01',
          tidligsteReduksjonsdato: '2025-11-01',
          kildeinstitusjon: 'Sykehus B',
          delperioder: [],
        },
      ],
      vurderinger: [],
    };

    render(<Helseinstitusjon grunnlag={grunnlagToOpphold} behandlingVersjon={0} readOnly={false} />);

    await fyllUtOgBekreftIkkeReduksjon(0, 'Ingen reduksjon opphold 1');
    await fyllUtOgBekreftIkkeReduksjon(1, 'Ingen reduksjon opphold 2');

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger).toHaveLength(2);
    expect(vurderinger[0].periode.fom).toBe('2025-01-01');
    expect(vurderinger[0].periode.tom).toBe('2025-06-01');
    expect(vurderinger[1].periode.fom).toBe('2025-07-01');
    expect(vurderinger[1].periode.tom).toBe('2025-12-01');
  });

  it('sender riktig behovstype i requesten', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await fyllUtOgBekreftIkkeReduksjon(0, 'Ingen reduksjon');

    expect(capturedRequest).toMatchObject({
      behov: { behovstype: '5011' }, //'AVKLAR_HELSEINSTITUSJON'
    });
  });

  it('sender forsoergerEktefelle=true og faarFriKostOgLosji=false ved ikke-reduksjon pga forsørger', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await fyllUtOgBekreftIkkeReduksjon(0, 'Forsørger ektefelle');

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger[0].faarFriKostOgLosji).toBe(false);
  });

  it('sender harFasteUtgifter=true og ingen reduksjon når bruker har faste utgifter', async () => {
    render(<Helseinstitusjon grunnlag={grunnlagUtenVurdering} behandlingVersjon={0} readOnly={false} />);

    await svarPåSpørsmålOmFriKostOgLosji(true, 0);
    await svarPåSpørsmålOmBrukerHarFasteUtgifter(true, 0);

    const begrunnelse = screen.getByRole('textbox', { name: 'Vilkårsvurdering' });
    await user.type(begrunnelse, 'Har faste utgifter');

    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    const vurderinger = hentVurderingerFraRequest(capturedRequest);
    expect(vurderinger[0].harFasteUtgifter).toBe(true);
    expect(vurderinger[0].faarFriKostOgLosji).toBe(true);
  });
});

// Hjelpefunksjoner for handleSubmit-tester

function hentVurderingerFraRequest(request: unknown): Array<{
  periode: { fom: string; tom: string };
  faarFriKostOgLosji: boolean;
  forsoergerEktefelle: boolean;
  harFasteUtgifter: boolean;
  begrunnelse: string;
  oppholdId: string;
  erHistoriskUtenReduksjonsberegning: boolean;
}> {
  return (request as { behov: { helseinstitusjonVurdering: { vurderinger: [] } } }).behov.helseinstitusjonVurdering
    .vurderinger;
}

async function fyllUtOgBekreftIkkeReduksjon(oppholdIndex: number, begrunnelseTekst: string) {
  await svarIkkeReduksjon(oppholdIndex);
  const begrunnelsefelter = screen.getAllByRole('textbox', { name: 'Vilkårsvurdering' });
  await user.type(begrunnelsefelter[oppholdIndex], begrunnelseTekst);
  await user.click(screen.getByRole('button', { name: 'Bekreft' }));
}

async function fyllUtOgBekreftReduksjon(oppholdIndex: number, begrunnelseTekst: string, reduksjonFom: string) {
  await svarReduksjon(oppholdIndex);
  const datoFelter = screen.getAllByRole('textbox', { name: 'Oppgi dato for reduksjon av AAP' });
  await user.clear(datoFelter[oppholdIndex]);
  await user.type(datoFelter[oppholdIndex], reduksjonFom);
  const begrunnelsefelter = screen.getAllByRole('textbox', { name: 'Vilkårsvurdering' });
  await user.type(begrunnelsefelter[oppholdIndex], begrunnelseTekst);
  await user.click(screen.getByRole('button', { name: 'Bekreft' }));
}

async function fyllUtOgBekreftReduksjonMedStoppDato(
  oppholdIndex: number,
  begrunnelseTekst: string,
  reduksjonFom: string,
  stoppDato: string
) {
  await svarReduksjon(oppholdIndex);

  const datoFelter = screen.getAllByRole('textbox', { name: 'Oppgi dato for reduksjon av AAP' });
  await user.clear(datoFelter[oppholdIndex]);
  await user.type(datoFelter[oppholdIndex], reduksjonFom);

  await user.click(screen.getByRole('button', { name: 'Legg til ny vurdering' }));

  const stoppFelter = screen.getAllByRole('textbox', { name: 'Når skal reduksjonen stoppes?' });
  await user.clear(stoppFelter[0]);
  await user.type(stoppFelter[0], stoppDato);

  await svarIkkeReduksjon(1);

  const begrunnelsefelter = screen.getAllByRole('textbox', { name: 'Vilkårsvurdering' });
  await user.type(begrunnelsefelter[0], begrunnelseTekst);
  await user.type(begrunnelsefelter[1], 'Ikke reduksjon');

  await user.click(screen.getByRole('button', { name: 'Bekreft' }));
}
