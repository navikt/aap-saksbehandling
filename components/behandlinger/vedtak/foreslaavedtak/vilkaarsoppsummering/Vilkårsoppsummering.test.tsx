import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Vilkårsoppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering';
import { Vilkårsinnhold } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkaarsinnhold';
import type { Vilkårsoppsummering as VilkårsoppsummeringType } from 'lib/types/vilkaarsoppsummering';
import { customRender } from 'lib/test/CustomRender';
import { SakContext } from 'context/saksbehandling/SakContext';
import type { SamordningGraderingOppsummeringGrunnlag } from 'lib/types/vilkaarsoppsummering';
import { describe, expect, it } from 'vitest';

const eksempel: VilkårsoppsummeringType = {
  avklaringsbehov: [
    {
      avklaringsbehovKode: '5003',
      vurderinger: [
        {
          fom: '2025-01-01',
          tom: '2025-12-31',
          status: 'IKKE_OPPFYLT',
          innhold: {
            type: 'SykdomInnhold',
            begrunnelse: 'Vurderingen er ikke oppfylt.',
            harSkadeSykdomEllerLyte: true,
            harNedsattArbeidsevne: 'NEI',
            erNedsettelseIArbeidsevneMerEnnHalvparten: false,
            bidiagnoser: [],
          },
          vurdertIDenneBehandlingen: true,
          vurdertAv: {
            ident: 'Z999999',
            ansattnavn: 'Kari Saksbehandler',
            enhetsnavn: 'Nav Løten',
            dato: '2025-03-10',
            kilde: 'SAKSBEHANDLER',
          },
          tidligereVurderinger: [
            {
              fom: '2024-01-01',
              tom: '2024-12-31',
              status: 'OPPFYLT',
              innhold: { type: 'TekstInnhold', begrunnelse: 'Tidligere vurdering.' },
              vurdertAv: {
                ident: 'Z123456',
                ansattnavn: 'Ola Nordmann',
                enhetsnavn: 'Nav Arbeid og ytelser Innlandet',
                dato: '2024-12-01',
                kilde: 'SAKSBEHANDLER',
              },
            },
          ],
        },
      ],
    },
  ],
};

const åpnePerioder = async (user: ReturnType<typeof userEvent.setup>) => {
  for (const region of screen.getAllByRole('region')) {
    const knapp = within(region).getAllByRole('button')[0];
    if (knapp.getAttribute('aria-expanded') === 'false') await user.click(knapp);
  }
  const knapper = screen.getAllByRole('button').filter((knapp) => /\d{4}/.test(knapp.textContent ?? ''));
  for (const knapp of knapper) {
    if (knapp.getAttribute('aria-expanded') === 'false') await user.click(knapp);
  }
};

const kortKnapp = (navn: RegExp) => within(screen.getByRole('region', { name: navn })).getAllByRole('button')[0];

describe('Vilkårsoppsummering', () => {
  it('rendrer ingenting når listen er tom', () => {
    customRender(<Vilkårsoppsummering vilkårsoppsummering={{ avklaringsbehov: [] }} />);

    expect(screen.queryByText('Vilkårsvurdering')).not.toBeInTheDocument();
  });

  it('viser periodiserte vurderinger i et lukket kort med utvidbare perioder', async () => {
    const user = userEvent.setup();
    customRender(<Vilkårsoppsummering vilkårsoppsummering={eksempel} />);

    const kort = within(screen.getByRole('region', { name: /Nedsatt arbeidsevne/ }));
    expect(kort.getByRole('heading', { name: /Nedsatt arbeidsevne/ })).toBeVisible();
    const kortknapp = kort.getAllByRole('button')[0];
    expect(kortknapp).toHaveAttribute('aria-expanded', 'false');

    await user.click(kortknapp);

    expect(kortknapp).toHaveAttribute('aria-expanded', 'true');
    const periodeknapp = kort.getAllByRole('button').find((knapp) => /\d{4}Ny/.test(knapp.textContent ?? ''))!;
    expect(periodeknapp).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Vurderingen er ikke oppfylt.')).not.toBeInTheDocument();

    await user.click(periodeknapp);

    expect(periodeknapp).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Ikke oppfylt')).toBeVisible();
    expect(screen.getByText('Vurderingen er ikke oppfylt.')).toBeVisible();
  });

  it('viser spørsmål og svar for §11-5', async () => {
    const user = userEvent.setup();
    customRender(<Vilkårsoppsummering vilkårsoppsummering={eksempel} />);

    await åpnePerioder(user);

    expect(screen.getByText('Hoveddiagnose')).toBeVisible();
    expect(screen.getByText('Bidiagnose')).toBeVisible();
  });

  it('viser spørsmål og svar for §11-6 uten spørsmål som ikke ble stilt', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5006',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: {
                    type: 'BistandInnhold',
                    begrunnelse: 'Trenger bistand.',
                    erBehovForAktivBehandling: true,
                    erBehovForArbeidsrettetTiltak: false,
                  },
                  tidligereVurderinger: [],
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Trenger bistand.')).toBeVisible();
    expect(screen.getByText('a: Har brukeren behov for aktiv behandling?')).toBeVisible();
    expect(screen.queryByText(/^c: Kan brukeren/)).not.toBeInTheDocument();
  });

  it('viser egne spørsmål og svar for lovvalg, oppholdskrav og sykepengeerstatning', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5017',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: {
                    type: 'LovvalgMedlemskapInnhold',
                    lovvalgBegrunnelse: 'Norsk lovvalg.',
                    lovvalgsland: 'NOR',
                    medlemskapBegrunnelse: 'Medlem.',
                    varMedlemIFolketrygd: true,
                  },
                  tidligereVurderinger: [],
                },
              ],
            },
            {
              avklaringsbehovKode: '5035',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'IKKE_OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: { type: 'OppholdskravInnhold', begrunnelse: 'Bor i Sverige.', oppfylt: false, land: 'SWE' },
                  tidligereVurderinger: [],
                },
              ],
            },
            {
              avklaringsbehovKode: '5007',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'IKKE_OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: {
                    type: 'SykepengeerstatningInnhold',
                    begrunnelse: 'Ingen rett.',
                    harRettPå: false,
                    grunn: 'SAMME_SYKDOM_INNEN_ETT_AAR',
                  },
                  tidligereVurderinger: [],
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Norsk lovvalg.')).toBeVisible();
    expect(screen.getByText('Var brukeren medlem av folketrygden?')).toBeVisible();
    expect(screen.getByText('Bor i Sverige.')).toBeVisible();
    expect(screen.getByText('Oppfyller brukerene vilkårene i § 11-3?')).toBeVisible();
    expect(screen.getByText('Har brukeren krav på sykepengeerstatning?')).toBeVisible();
  });

  it('viser spørsmål og svar for student og overgang til arbeid og uføre', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5037',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: {
                    type: 'StudentInnhold',
                    begrunnelse: 'Studiet er avbrutt.',
                    harAvbruttStudie: true,
                    godkjentStudieAvLånekassen: true,
                    bidiagnoser: [],
                  },
                  tidligereVurderinger: [],
                },
              ],
            },
            {
              avklaringsbehovKode: '5032',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: { type: 'OvergangArbeidInnhold', begrunnelse: 'Arbeidssøker.', brukerRettPåAAP: true },
                  tidligereVurderinger: [],
                },
              ],
            },
            {
              avklaringsbehovKode: '5031',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'IKKE_OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: {
                    type: 'OvergangUføreInnhold',
                    begrunnelse: 'Har søkt.',
                    brukerHarSøktOmUføretrygd: true,
                    brukerHarFåttVedtakOmUføretrygd: 'JA_AVSLAG',
                  },
                  tidligereVurderinger: [],
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Er studiet godkjent av Lånekassen?')).toBeVisible();
    expect(screen.getByText('Har brukeren krav AAP i perioden som arbeidssøker etter § 11-17?')).toBeVisible();
    expect(screen.getByText('Har brukeren søkt om uføretrygd?')).toBeVisible();
  });

  it('viser nei-svar om Lånekassen og utelater ubesvarte oppfølgingsspørsmål for student', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5037',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'IKKE_OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: {
                    type: 'StudentInnhold',
                    begrunnelse: 'Studiet er ikke godkjent.',
                    harAvbruttStudie: true,
                    godkjentStudieAvLånekassen: false,
                    bidiagnoser: [],
                  },
                  tidligereVurderinger: [],
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    const spørsmål = screen.getByText('Er studiet godkjent av Lånekassen?');
    expect(spørsmål.nextElementSibling).toHaveTextContent('nei');
    expect(screen.queryByText('Er studiet avbrutt pga sykdom eller skade?')).not.toBeInTheDocument();
    expect(screen.queryByText('Har brukeren behov for behandling for å gjenoppta studiet?')).not.toBeInTheDocument();
    expect(screen.queryByText('Ikke besvart')).not.toBeInTheDocument();
  });

  it('viser spørsmål og svar for yrkesskade', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5013',
              vurderinger: [
                {
                  status: 'OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: {
                    type: 'YrkesskadeInnhold',
                    begrunnelse: 'Skaden gir nedsatt arbeidsevne.',
                    erÅrsakssammenheng: true,
                    andelAvNedsettelsen: 40,
                    oppgittYrkesskadeISøknad: true,
                    yrkesskader: [
                      {
                        ref: 'ref-1',
                        erTilknyttet: true,
                        kilde: 'INFOTRYGD',
                        saksnummer: 1234,
                        skadedato: '2024-05-01',
                        skadeart: 'ulykke',
                      },
                    ],
                  },
                  tidligereVurderinger: [],
                },
              ],
            },
          ],
        }}
      />
    );

    await user.click(kortKnapp(/yrkesskade/i));

    await åpnePerioder(user);

    expect(screen.getByText('Finnes det en årsakssammenheng mellom yrkesskade og nedsatt arbeidsevne?')).toBeVisible();
    expect(screen.getByText('1234')).toBeVisible();
    expect(screen.getByText('Ulykke')).toBeVisible();
    expect(screen.getByText('40')).toBeVisible();
    expect(screen.getByText(/Har du yrkesskade eller yrkessykdom/)).toHaveTextContent('Ja');
  });

  it('viser spørsmål og svar for fritak, etablering og vedtakslengde', async () => {
    const user = userEvent.setup();
    const periode = { fom: '2025-01-01', vurdertIDenneBehandlingen: true, tidligereVurderinger: [] };
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5005',
              vurderinger: [
                {
                  ...periode,
                  status: 'OPPFYLT',
                  innhold: { type: 'FritakMeldepliktInnhold', begrunnelse: 'Har fritak.', harFritak: true },
                },
              ],
            },
            {
              avklaringsbehovKode: '5058',
              vurderinger: [
                {
                  ...periode,
                  status: 'OPPFYLT',
                  innhold: {
                    type: 'EtableringEgenVirksomhetInnhold',
                    begrunnelse: 'Egen bedrift.',
                    virksomhetNavn: 'Bedrift AS',
                    foreliggerFagligVurdering: true,
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Skal brukeren få fritak fra meldeplikt?')).toBeVisible();
    expect(screen.getByText('Bedrift AS')).toBeVisible();
  });

  it('viser spørsmål og svar for arbeidsevne, beregningstidspunkt, inntekt og inntektsbortfall', async () => {
    const user = userEvent.setup();
    const periode = { fom: '2025-01-01', vurdertIDenneBehandlingen: true, tidligereVurderinger: [] };
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5004',
              vurderinger: [
                {
                  ...periode,
                  innhold: { type: 'ArbeidsevneInnhold', begrunnelse: 'Kan jobbe litt.', arbeidsevne: 40 },
                },
              ],
            },
            {
              avklaringsbehovKode: '5008',
              vurderinger: [
                {
                  ...periode,
                  innhold: {
                    type: 'BeregningstidspunktInnhold',
                    begrunnelse: 'Nedsatt fra sykemelding.',
                    nedsattArbeidsevneDato: '2024-06-01',
                    årsak: 'SYKEMELDINGSDATO',
                  },
                },
              ],
            },
            {
              avklaringsbehovKode: '5014',
              vurderinger: [
                {
                  ...periode,
                  innhold: {
                    type: 'YrkesskadeinntektInnhold',
                    begrunnelse: 'Anslått inntekt.',
                    referanse: 'ref',
                    antattÅrligInntekt: 500000,
                    yrkesskade: { ref: 'ref', erTilknyttet: true, kilde: 'INFOTRYGD', saksnummer: 4711 },
                  },
                },
              ],
            },
            {
              avklaringsbehovKode: '7001',
              vurderinger: [
                {
                  ...periode,
                  innhold: { type: 'ManuellInntektInnhold', begrunnelse: 'Endret inntekt.', år: 2023, beløp: 300000 },
                },
              ],
            },
            {
              avklaringsbehovKode: '5040',
              vurderinger: [
                {
                  ...periode,
                  innhold: { type: 'InntektsbortfallInnhold', begrunnelse: 'Har rett.', rettTilUttak: true },
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Oppgi arbeidsevnen som ikke er utnyttet i prosent')).toBeVisible();
    expect(screen.getByText('40 %')).toBeVisible();
    expect(screen.getByText('Årsak til beregningstidspunkt')).toBeVisible();
    expect(screen.getByText('Sykemeldingsdato')).toBeVisible();
    expect(screen.getByText('Anslått årlig arbeidsinntekt på skadetidspunkt')).toBeVisible();
    expect(screen.getByText('4711')).toBeVisible();
    expect(screen.getByText('Beregnet PGI')).toBeVisible();
    expect(screen.getByRole('columnheader', { name: 'Totalt' })).toBeVisible();
    expect(screen.getAllByRole('cell', { name: /300\s000/ })).toHaveLength(2);
    expect(screen.queryByText('EØS-inntekt')).not.toBeInTheDocument();
    expect(screen.getByText('Har brukeren rett til uttak av hel alderspensjon etter kapittel 19 og 20?')).toBeVisible();
  });

  it('viser spørsmål og svar for barnetillegg, soning og helseinstitusjon', async () => {
    const user = userEvent.setup();
    const periode = { fom: '2025-02-01', vurdertIDenneBehandlingen: true, tidligereVurderinger: [] };
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5009',
              vurderinger: [
                {
                  ...periode,
                  status: 'OPPFYLT',
                  innhold: {
                    type: 'BarnetilleggInnhold',
                    erFolkeregisterbarn: false,
                    begrunnelse: 'Barnet bor hos bruker.',
                    harForeldreAnsvar: true,
                    erFosterforelder: true,
                  },
                },
              ],
            },
            {
              avklaringsbehovKode: '5010',
              vurderinger: [
                {
                  ...periode,
                  status: 'STANS',
                  innhold: { type: 'SoningInnhold', begrunnelse: 'Soner i fengsel.', skalOpphøre: true },
                },
              ],
            },
            {
              avklaringsbehovKode: '5011',
              vurderinger: [
                {
                  ...periode,
                  status: 'REDUKSJON',
                  innhold: {
                    type: 'HelseinstitusjonInnhold',
                    begrunnelse: 'Bor på institusjon.',
                    faarFriKostOgLosji: true,
                    forsoergerEktefelle: false,
                    harFasteUtgifter: null,
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Har fosterhjemsordningen vart i to år eller er den av varig karakter?')).toBeVisible();
    expect(screen.getByText('Barnetillegget gis fra')).toBeVisible();
    expect(screen.getByText('Stans')).toBeVisible();
    expect(screen.getByText('Skal ytelsen stoppes på grunn av soning?')).toBeVisible();
    expect(screen.getByText('Forsørger brukeren ektefelle eller tilsvarende?')).toBeVisible();
    expect(screen.queryByText(/Har bruker faste utgifter/)).not.toBeInTheDocument();
    expect(screen.getByText('Oppgi dato for reduksjon av AAP')).toBeVisible();
  });

  it('viser hvilket barn hver barnetilleggsvurdering gjelder', async () => {
    const user = userEvent.setup();
    const barn = (navn: string, ident: string, erFolkeregisterbarn: boolean) => ({
      fom: '2025-02-01',
      vurdertIDenneBehandlingen: true,
      tidligereVurderinger: [],
      status: 'OPPFYLT' as const,
      innhold: {
        type: 'BarnetilleggInnhold' as const,
        begrunnelse: `Begrunnelse for ${navn}`,
        harForeldreAnsvar: true,
        erFolkeregisterbarn,
        navn,
        ident,
        fødselsdato: '2018-03-12',
      },
    });
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5009',
              vurderinger: [barn('Kari Nordmann', '12345678901', true), barn('Ola Nordmann', '10987654321', false)],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText(/Kari Nordmann, 12345678901/)).toBeVisible();
    expect(screen.getByText(/Ola Nordmann, 10987654321/)).toBeVisible();
    expect(screen.getAllByText('Barn')).toHaveLength(2);
    expect(screen.getByTitle('registrert barn 12345678901')).toBeInTheDocument();
    expect(screen.getAllByTitle('manuelt barn ikon')).toHaveLength(1);

    expect(screen.getByText('Begrunnelse for Kari Nordmann')).toBeVisible();
    expect(screen.getByText('Begrunnelse for Ola Nordmann')).toBeVisible();
  });

  it('viser krav og spørsmål for avslag etter § 11-27', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5042',
              vurderinger: [
                {
                  fom: '2025-02-01',
                  status: 'IKKE_OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'Avslag11_27Innhold',
                    begrunnelse: 'Brukeren har full ytelse.',
                    harAnnenFullYtelse: true,
                    brukersYtelse: 'SYKEPENGER',
                    brukersYtelseTom: null,
                    harSykepengegrunnlagOver2G: null,
                    harArbeidsgiverSykepengerUtbetaling: null,
                    skalAvslås1127: true,
                    krav: {
                      søknadsdokument: '123456',
                      type: 'RELEVANT_KRAV',
                      søknadsdato: '2025-02-01',
                      muligRettighetFra: '2025-02-01',
                    },
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    expect(screen.getByText('Nytt krav om AAP')).toBeVisible();
    expect(screen.getByText('123456')).toBeVisible();
    expect(screen.getByText('Mulig rett fra')).toBeVisible();
    expect(screen.queryByText('Brukeren har full ytelse.')).not.toBeInTheDocument();

    await åpnePerioder(user);

    expect(screen.getByText('Har brukeren en annen ytelse som regnes som full ytelse fra folketrygden?')).toBeVisible();
    expect(screen.getByText('Brukeren har full ytelse.')).toBeVisible();
  });

  it('viser vurderinger uten periode i et lukket utvidbart kort', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5053',
              foreløpigBehandlingsutfall: {
                tidligereVurderinger: [
                  {
                    periode: { fom: '2025-02-01', tom: '2025-12-31' },
                    utfall: 'POTENSIELT_OPPFYLT',
                    rettighetstype: 'BISTANDSBEHOV',
                  },
                ],
              },
              vurderinger: [
                {
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: { type: 'TekstInnhold', begrunnelse: 'Du får AAP fordi …' },
                },
              ],
            },
          ],
        }}
      />
    );

    const knapp = screen.getByRole('button', { expanded: false });
    await user.click(knapp);

    expect(knapp).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Foreløpig resultat')).toBeVisible();
    expect(screen.getByText('Derfor får du AAP / Derfor får du ikke AAP')).toBeVisible();
    expect(screen.getByText('Du får AAP fordi …')).toBeVisible();
  });

  it('viser begrunnelse og ytelser uten status for samordning gradering', async () => {
    const user = userEvent.setup();
    customRender(
      <SakContext value={{ sak: { saksnummer: '1', periode: { fom: '2025-01-01', tom: '2026-01-01' } } as never }}>
        <Vilkårsoppsummering
          vilkårsoppsummering={{
            avklaringsbehov: [
              {
                avklaringsbehovKode: '5012',
                samordningGrunnlag: {
                  ytelser: [
                    {
                      ytelseType: 'SYKEPENGER',
                      periode: { fom: '2025-02-01', tom: '2025-03-31' },
                      kilde: 'SPLEIS',
                      gradering: 50,
                    },
                  ],
                  feriePerioder: [],
                } as unknown as SamordningGraderingOppsummeringGrunnlag,
                vurderinger: [
                  {
                    fom: null,
                    tom: null,
                    status: null,
                    vurdertIDenneBehandlingen: true,
                    tidligereVurderinger: [],
                    innhold: {
                      type: 'SamordningGraderingInnhold',
                      begrunnelse: 'Samordnet mot sykepenger.',
                      ytelser: [{ ytelseType: 'SYKEPENGER', fom: '2025-02-01', tom: '2025-03-31', gradering: 50 }],
                    },
                  },
                ],
              },
            ],
          }}
        />
      </SakContext>
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByText('Samordnet mot sykepenger.')).toBeVisible();
    expect(screen.getByRole('columnheader', { name: 'Samordningsgrad (%)' })).toBeVisible();
    const samordningsrad = within(screen.getByRole('row', { name: /Sykepenger 50$/ }));
    expect(samordningsrad.getByRole('cell', { name: '01.02.2025 - 31.03.2025' })).toBeVisible();
    expect(samordningsrad.getByRole('cell', { name: 'Sykepenger' })).toBeVisible();
    expect(samordningsrad.getByRole('cell', { name: '50' })).toBeVisible();
    expect(screen.getByText('Vedtak om folketrygdytelser')).toBeVisible();
    expect(screen.getByRole('cell', { name: 'SPLEIS' })).toBeVisible();
    expect(screen.queryByText(/reduksjon/i)).not.toBeInTheDocument();
  });

  it('viser tittel, begrunnelse og ytelsestabell uten status for andre statlige ytelser', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5027',
              vurderinger: [
                {
                  fom: null,
                  tom: null,
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'AndreStatligeYtelserInnhold',
                    begrunnelse: 'Har fått dagpenger.',
                    perioder: [{ ytelse: 'DAGPENGER', fom: '2025-02-01', tom: '2025-03-31' }],
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    expect(screen.getByRole('region', { name: 'Andre ytelser til avregning, kort 1' })).toBeVisible();
    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByText('Har fått dagpenger.')).toBeVisible();
    expect(screen.getByRole('cell', { name: 'Dagpenger' })).toBeVisible();
    expect(screen.getByRole('cell', { name: '01.02.2025 - 31.03.2025' })).toBeVisible();
    expect(screen.queryByText(/februar 2025/)).not.toBeInTheDocument();
  });

  it('viser begrunnelse og periodetabell for samordning sykestipend', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5034',
              vurderinger: [
                {
                  fom: null,
                  tom: null,
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'SykestipendInnhold',
                    begrunnelse: 'Har sykestipend.',
                    perioder: [{ fom: '2025-02-01', tom: '2025-03-31' }],
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByText('Har sykestipend.')).toBeVisible();
    expect(screen.getByRole('cell', { name: 'Sykestipend inkludert karanteneperiode' })).toBeVisible();
    expect(screen.getByRole('cell', { name: '01.02.2025 - 31.03.2025' })).toBeVisible();
  });

  it('viser periodetabell for samordning barnepensjon', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5036',
              vurderinger: [
                {
                  fom: null,
                  tom: null,
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'BarnepensjonInnhold',
                    begrunnelse: 'Mottar barnepensjon.',
                    perioder: [{ fom: '2025-02-01', tom: '2025-03-31', månedsbeløp: 2600 }],
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByText('Mottar barnepensjon.')).toBeVisible();
    expect(screen.getByRole('cell', { name: 'Barnepensjon' })).toBeVisible();
    expect(screen.getByRole('columnheader', { name: 'Dagsats' })).toBeVisible();
  });

  it('viser periodetabell for samordning uføre', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5024',
              vurderinger: [
                {
                  fom: null,
                  tom: null,
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'SamordningUføreInnhold',
                    begrunnelse: 'Delvis uføretrygd.',
                    perioder: [{ virkningstidspunkt: '2025-02-01', uføregrad: 50 }],
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByText('Delvis uføretrygd.')).toBeVisible();
    expect(screen.getByRole('cell', { name: '01.02.2025' })).toBeVisible();
    expect(screen.getByRole('cell', { name: '50' })).toBeVisible();
  });

  it('viser periodetabell for samordning arbeidsgiver', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5030',
              vurderinger: [
                {
                  fom: null,
                  tom: null,
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'SamordningArbeidsgiverInnhold',
                    begrunnelse: 'Lønn fra arbeidsgiver.',
                    perioder: [{ fom: '2025-02-01', tom: '2025-03-31' }],
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByText('Lønn fra arbeidsgiver.')).toBeVisible();
    expect(screen.getByRole('cell', { name: '01.02.2025' })).toBeVisible();
    expect(screen.getByRole('cell', { name: '31.03.2025' })).toBeVisible();
  });

  it('stryker ikke datoene til en tidligere vedtakslengde som er avsluttet før den nye starter', async () => {
    const user = userEvent.setup();
    const vedtakslengde = (fom: string, tom: string, vurdertIDenneBehandlingen: boolean) => ({
      fom,
      tom,
      status: null,
      vurdertIDenneBehandlingen,
      tidligereVurderinger: [],
      innhold: {
        type: 'VedtakslengdeInnhold' as const,
        begrunnelse: 'Begrunnelse',
        sluttdato: tom,
        vurdertManuelt: false,
        årsaker: [],
      },
    });
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5059',
              vurderinger: [
                vedtakslengde('2025-01-01', '2025-12-31', false),
                vedtakslengde('2026-01-01', '2026-12-31', true),
              ],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    const tidligere = screen.getByRole('button', { name: /Tidligere vurdering/ });
    expect(tidligere.querySelector('.streketUtTekst, [class*="streketUtTekst"]')).toBeNull();
  });

  it.each([
    [
      'beholdt sluttdato',
      '2027-09-06',
      'BEHOLDT' as const,
      ['Vedtak til og med 6. september 2027', 'Sluttdato beholdt: 6. september 2027'],
    ],
    [
      'beholdt og så forlenget',
      '2028-09-06',
      'FORLENGET' as const,
      [
        'Vedtak til og med 6. september 2027',
        'Sluttdato beholdt: 6. september 2027',
        'Forlenget til og med 6. september 2028',
      ],
    ],
  ])('viser vedtakslengde som beslutninger: %s', async (_, nySluttdato, nyEndring, forventet) => {
    const user = userEvent.setup();
    const vedtakslengde = (
      endring: 'FØRSTE' | 'BEHOLDT' | 'FORLENGET',
      sluttdato: string,
      vurdertIDenneBehandlingen: boolean
    ) => ({
      status: null,
      vurdertIDenneBehandlingen,
      tidligereVurderinger: [],
      innhold: {
        type: 'VedtakslengdeInnhold' as const,
        begrunnelse: endring,
        sluttdato,
        endring,
        forrigeSluttdato: endring === 'FØRSTE' ? null : '2027-09-06',
        vurdertManuelt: true,
        årsaker: [],
      },
    });
    const tidligere = [vedtakslengde('FØRSTE', '2027-09-06', false)];
    if (nyEndring === 'FORLENGET') tidligere.push(vedtakslengde('BEHOLDT', '2027-09-06', false));

    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5059',
              vurderinger: [vedtakslengde(nyEndring, nySluttdato, true), ...tidligere],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    const kort = screen.getAllByRole('button', { name: /til og med|Sluttdato beholdt/ });
    expect(kort).toHaveLength(forventet.length);
    kort.forEach((k, i) => expect(k).toHaveTextContent(forventet[i]));
    expect(kort.at(-1)).toHaveTextContent('Ny');
    expect(screen.queryByText('Periode')).not.toBeInTheDocument();

    await user.click(kort.at(-1)!);

    expect(screen.getByText('Tidligere sluttdato')).toBeVisible();
    expect(screen.getByText(nyEndring === 'BEHOLDT' ? 'Behold sluttdato' : 'Forleng vedtak')).toBeVisible();
  });

  it('viser tjenestepensjonstabell og valg for refusjonskrav', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5056',
              vurderinger: [
                {
                  fom: null,
                  tom: null,
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'RefusjonskravInnhold',
                    begrunnelse: 'Holder igjen etterbetaling.',
                    skalEtterbetalingHoldesIgjen: true,
                    ytelser: [{ fom: '2025-02-01', tom: '2025-03-31', ordning: 'KLP', ytelse: 'AFP' }],
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByRole('cell', { name: 'KLP' })).toBeVisible();
    expect(screen.getByRole('cell', { name: '01.02.2025 - 31.03.2025' })).toBeVisible();
    expect(screen.getByText('Holder igjen etterbetaling.')).toBeVisible();
    expect(screen.getByText('ja')).toBeVisible();
  });

  it('viser valgt unntaksvilkår med alternativtekst for forutgående medlemskap', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5020',
              vurderinger: [
                {
                  fom: '2025-02-01',
                  tom: null,
                  status: 'OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  tidligereVurderinger: [],
                  innhold: {
                    type: 'ForutgåendeMedlemskapInnhold',
                    begrunnelse: 'Medlem i minst ett år.',
                    harForutgåendeMedlemskap: false,
                    varMedlemMedNedsattArbeidsevne: true,
                    medlemMedUnntakAvMaksFemAar: null,
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText(/^a: Ja, brukeren har vært medlem i folketrygden i minst ett år/)).toBeVisible();
  });

  it('viser kvalitetssikret av og besluttet av på kortet', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5006',
              kvalitetssikretAv: {
                ident: 'Z222222',
                ansattnavn: 'Kari Kvalitet',
                enhetsnavn: 'Nav Løten',
                dato: '2025-03-11',
                kilde: 'SAKSBEHANDLER',
              },
              besluttetAv: {
                ident: 'Z333333',
                ansattnavn: 'Bjarne Beslutter',
                dato: '2025-03-12',
                erRetur: true,
                kilde: 'SAKSBEHANDLER',
              },
              vurderinger: [
                {
                  fom: '2025-01-01',
                  status: 'OPPFYLT',
                  vurdertIDenneBehandlingen: true,
                  innhold: { type: 'TekstInnhold', begrunnelse: 'Begrunnelse.' },
                  tidligereVurderinger: [],
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Kvalitetssikret av Kari Kvalitet, 11.03.2025')).toBeVisible();
    expect(screen.getByText('Returnert av Bjarne Beslutter, 12.03.2025')).toBeVisible();
  });

  it('viser vurdert av, kvalitetssikret av og besluttet av for kort uten periode', async () => {
    const user = userEvent.setup();
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5053',
              kvalitetssikretAv: {
                ident: 'Z222222',
                ansattnavn: 'Kari Kvalitet',
                dato: '2025-03-11',
                kilde: 'SAKSBEHANDLER',
              },
              besluttetAv: {
                ident: 'Z333333',
                ansattnavn: 'Bjarne Beslutter',
                dato: '2025-03-12',
                kilde: 'SAKSBEHANDLER',
              },
              vurderinger: [
                {
                  fom: null,
                  tom: null,
                  status: null,
                  vurdertIDenneBehandlingen: true,
                  vurdertAv: {
                    ident: 'Z111111',
                    ansattnavn: 'Ola Saksbehandler',
                    dato: '2025-03-10',
                    kilde: 'SAKSBEHANDLER',
                  },
                  tidligereVurderinger: [],
                  innhold: { type: 'TekstInnhold', begrunnelse: 'Du får AAP fordi …' },
                },
              ],
            },
          ],
        }}
      />
    );

    await user.click(screen.getAllByRole('button', { expanded: false })[0]);

    expect(screen.getByText('Vurdert av Ola Saksbehandler, 10.03.2025')).toBeVisible();
    expect(screen.getByText('Kvalitetssikret av Kari Kvalitet, 11.03.2025')).toBeVisible();
    expect(screen.getByText('Besluttet av Bjarne Beslutter, 12.03.2025')).toBeVisible();
  });

  it('viser tidligere vurderinger når de åpnes', async () => {
    const user = userEvent.setup();
    const avklaringsbehovVurdering = eksempel.avklaringsbehov[0];
    const periode = avklaringsbehovVurdering.vurderinger[0];
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              ...avklaringsbehovVurdering,
              vurderinger: [
                {
                  ...periode,
                  tidligereVurderinger: [
                    ...periode.tidligereVurderinger,
                    {
                      fom: '2023-01-01',
                      tom: '2023-12-31',
                      status: 'OPPFYLT',
                      innhold: {
                        type: 'SykdomInnhold',
                        begrunnelse: 'Tidligere sykdomsvurdering.',
                        harSkadeSykdomEllerLyte: true,
                        harNedsattArbeidsevne: 'NEI',
                        bidiagnoser: [],
                      },
                    },
                  ],
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);
    expect(screen.getByText('Vurdert av Kari Saksbehandler, 10.03.2025')).toBeVisible();

    expect(screen.getByText('Tidligere vurdering.')).toBeVisible();
    expect(screen.getByText('Tidligere sykdomsvurdering.')).toBeVisible();
    expect(screen.getAllByText('Hoveddiagnose')).toHaveLength(2);
    expect(screen.getByText('Vurdert av Ola Nordmann, Nav Arbeid og ytelser Innlandet, 01.12.2024')).toBeVisible();
  });

  it.each(['4401', '5002', '5029'] as const)(
    'viser periode og begrunnelse for kode %s med standard tekstvisning',
    async (kode) => {
      const user = userEvent.setup();
      customRender(
        <Vilkårsoppsummering
          vilkårsoppsummering={{
            avklaringsbehov: [
              {
                avklaringsbehovKode: kode,
                vurderinger: [
                  {
                    fom: '2025-01-01',
                    status: 'OPPFYLT',
                    vurdertIDenneBehandlingen: true,
                    innhold: { type: 'TekstInnhold', begrunnelse: 'Vurdering uten egen innholdsvisning.' },
                    tidligereVurderinger: [],
                  },
                ],
              },
            ],
          }}
        />
      );

      await user.click(within(screen.getByRole('region')).getAllByRole('button')[0]);

      expect(screen.getByText('Oppfylt')).toBeVisible();
      expect(screen.getByText('Ny')).toBeVisible();
      expect(screen.queryByText('Vurdering uten egen innholdsvisning.')).not.toBeInTheDocument();

      await åpnePerioder(user);

      expect(screen.getByText('Vurdering uten egen innholdsvisning.')).toBeVisible();
    }
  );

  it('viser spørsmål og svar for formkrav og klagevurdering', async () => {
    const user = userEvent.setup();
    const vurdering = { vurdertIDenneBehandlingen: true, tidligereVurderinger: [] };
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '6000',
              vurderinger: [
                {
                  ...vurdering,
                  innhold: {
                    type: 'FormkravInnhold',
                    begrunnelse: 'Formkravene er oppfylt.',
                    erBrukerPart: true,
                    erKonkret: true,
                    erFristOverholdt: false,
                    likevelBehandles: true,
                    erSignert: true,
                  },
                },
              ],
            },
            {
              avklaringsbehovKode: '6002',
              vurderinger: [
                {
                  ...vurdering,
                  innhold: {
                    type: 'KlagevurderingKontorInnhold',
                    begrunnelse: 'Klagen tas til følge.',
                    notat: 'Se vedlagt notat.',
                    innstilling: 'DELVIS_OMGJØR',
                    vilkårSomOmgjøres: ['FOLKETRYGDLOVEN_11_5'],
                    vilkårSomOpprettholdes: ['FOLKETRYGDLOVEN_11_6'],
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Er klagefristen overholdt?')).toBeVisible();
    expect(screen.getByText('Skal klagen likevel behandles?')).toBeVisible();
    expect(screen.getByText('Formkravene er oppfylt.')).toBeVisible();
    expect(screen.getByText('Delvis omgjøring')).toBeVisible();
    expect(screen.getByText('Vilkår som omgjøres')).toBeVisible();
    expect(screen.getByText('Vilkår som opprettholdes')).toBeVisible();
    expect(screen.getByText('Se vedlagt notat.')).toBeVisible();
  });

  it('viser spørsmål og svar for aktivitetsplikt § 11-7 og § 11-9', async () => {
    const user = userEvent.setup();
    const periode = { fom: '2025-01-01', vurdertIDenneBehandlingen: true, tidligereVurderinger: [] };
    customRender(
      <Vilkårsoppsummering
        vilkårsoppsummering={{
          avklaringsbehov: [
            {
              avklaringsbehovKode: '4101',
              vurderinger: [
                {
                  ...periode,
                  innhold: {
                    type: 'Aktivitetsplikt11_7Innhold',
                    begrunnelse: 'Brukeren har ikke levert dokumentasjon.',
                    erOppfylt: false,
                    skalIgnorereVarselFrist: false,
                    utfall: 'STANS',
                  },
                },
              ],
            },
            {
              avklaringsbehovKode: '4201',
              vurderinger: [
                {
                  ...periode,
                  innhold: {
                    type: 'Aktivitetsplikt11_9Innhold',
                    begrunnelse: 'Ikke møtt uten grunn.',
                    brudd: 'IKKE_MØTT_TIL_MØTE',
                    dato: '2025-02-03',
                    grunn: 'IKKE_RIMELIG_GRUNN',
                  },
                },
              ],
            },
          ],
        }}
      />
    );

    await åpnePerioder(user);

    expect(screen.getByText('Oppfyller brukeren aktivitetsplikten sin etter § 11-7?')).toBeVisible();
    expect(screen.getByText('Stans')).toBeVisible();
    expect(screen.getByText('Brukeren har ikke levert dokumentasjon.')).toBeVisible();
    expect(screen.getByText('Ikke møtt til møte med Nav')).toBeVisible();
    expect(screen.getByText('03.02.2025')).toBeVisible();
    expect(screen.getByText('Uten rimelig grunn')).toBeVisible();
  });

  it('kaster feil dersom en ukjent behovskode mottas', () => {
    const ukjentKode = '88888' as VilkårsoppsummeringType['avklaringsbehov'][number]['avklaringsbehovKode'];

    expect(() =>
      customRender(
        <Vilkårsinnhold
          avklaringsbehov={{
            avklaringsbehovKode: ukjentKode,
            vurderinger: [
              {
                vurdertIDenneBehandlingen: false,
                innhold: { type: 'TekstInnhold', begrunnelse: 'Ukjent vurdering.' },
                tidligereVurderinger: [],
              },
            ],
          }}
        />
      )
    ).toThrow('Skal ikke nå hit');
  });
});
