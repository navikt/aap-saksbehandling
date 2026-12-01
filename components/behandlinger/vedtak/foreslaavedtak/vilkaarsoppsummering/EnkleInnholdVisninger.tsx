import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei, getJaNeiEllerIkkeBesvart } from 'lib/utils/form';
import { formaterTilNok, formaterTilProsent } from 'lib/utils/string';
import type {
  ArbeidsevneInnhold,
  ArbeidsopptrappingInnhold,
  BarnetilleggInnhold,
  BeregningstidspunktInnhold,
  EtableringEgenVirksomhetInnhold,
  FritakMeldepliktInnhold,
  HelseinstitusjonInnhold,
  InntektsbortfallInnhold,
  ManuellInntektInnhold,
  SoningInnhold,
  VedtakslengdeInnhold,
  YrkesskadeinntektInnhold,
} from 'lib/types/vilkaarsoppsummering';

import { årsakOversettelse } from 'components/behandlinger/vedtakslengde/årsakalternativer';
import { YrkesskadeTabell } from 'components/behandlinger/grunnlag/yrkesskadegrunnlagberegning/yrkesskadetabell/YrkesskadeTabell';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';

/** Skrivebeskyttede visninger av vilkår som har få spørsmål og ingen eksisterende lesevisning. Spørsmålene er hentet fra skjemaene. */

export const FritakMeldepliktVisning = ({
  innhold,
  fom,
}: {
  innhold: FritakMeldepliktInnhold;
  fom?: string | null;
}) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra?" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Skal brukeren få fritak fra meldeplikt?"
      svar={getJaNeiEllerIkkeBesvart(innhold.harFritak)}
    />
  </VStack>
);

export const ArbeidsopptrappingVisning = ({
  innhold,
  fom,
}: {
  innhold: ArbeidsopptrappingInnhold;
  fom?: string | null;
}) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra?" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Har brukeren en reell mulighet til å trappe opp til en 100% stilling?"
      svar={getJaNeiEllerIkkeBesvart(innhold.reellMulighetTilOpptrapping)}
    />
    <SpørsmålOgSvar
      spørsmål="Har brukeren rett til AAP i arbeidsopptrapping etter § 11-23 6. ledd?"
      svar={getJaNeiEllerIkkeBesvart(innhold.rettPaaAAPIOpptrapping)}
    />
  </VStack>
);

export const VedtakslengdeVisning = ({ innhold }: { innhold: VedtakslengdeInnhold }) => {
  const årsaker = innhold.årsaker.filter((årsak) => årsak !== 'AUTOMATISK');
  return (
    <VStack gap="space-20">
      <SpørsmålOgSvar spørsmål="Vedtaket gjelder til og med" svar={formaterDatoForFrontend(innhold.sluttdato)} />
      {årsaker.length > 0 && (
        <SpørsmålOgSvar spørsmål="Årsak" svar={årsaker.map((årsak) => årsakOversettelse[årsak]).join(', ')} />
      )}
      {innhold.begrunnelse && <SpørsmålOgSvar spørsmål="Begrunnelse" svar={innhold.begrunnelse} />}
    </VStack>
  );
};

const eierskapTekst: Record<NonNullable<EtableringEgenVirksomhetInnhold['brukerEierVirksomheten']>, string> = {
  EIER_MINST_50_PROSENT: 'Ja, bruker eier minst 50% av virksomheten',
  EIER_MINST_50_PROSENT_MED_FLER: 'Ja, bruker eier minst 50% av virksomheten sammen med andre',
  NEI: 'Nei',
};

export const EtableringEgenVirksomhetVisning = ({
  innhold,
  fom,
}: {
  innhold: EtableringEgenVirksomhetInnhold;
  fom?: string | null;
}) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Navn på virksomhet" svar={innhold.virksomhetNavn} />
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Foreligger det en næringsfaglig vurdering?"
      svar={getJaNeiEllerIkkeBesvart(innhold.foreliggerFagligVurdering)}
    />
    {innhold.jobberBrukerAktivMedVirksomheten != null && (
      <SpørsmålOgSvar
        spørsmål="Jobber bruker aktivt med å etablere virksomheten?"
        svar={getJaNeiEllerIkkeBesvart(innhold.jobberBrukerAktivMedVirksomheten)}
      />
    )}
    {innhold.virksomhetErNy != null && (
      <SpørsmålOgSvar spørsmål="Er virksomheten ny?" svar={getJaNeiEllerIkkeBesvart(innhold.virksomhetErNy)} />
    )}
    {innhold.brukerEierVirksomheten != null && (
      <SpørsmålOgSvar spørsmål="Eier brukeren virksomheten?" svar={eierskapTekst[innhold.brukerEierVirksomheten]} />
    )}
    {innhold.kanFøreTilSelvforsørget != null && (
      <SpørsmålOgSvar
        spørsmål="Antas det at etablering av virksomheten vil føre til at bruker blir selvforsørget?"
        svar={getJaNeiEllerIkkeBesvart(innhold.kanFøreTilSelvforsørget)}
      />
    )}
    {innhold.fase != null && <SpørsmålOgSvar spørsmål="Hvilken fase er virksomheten i?" svar={innhold.fase} />}
    {innhold.fase === 'OPPSTART' && innhold.erRegistrertINødvendigeOffentligeRegister != null && (
      <SpørsmålOgSvar
        spørsmål="Er det dokumentert at virksomheten er registrert i de nødvendige offentlige registrene"
        svar={getJaNeiEllerIkkeBesvart(innhold.erRegistrertINødvendigeOffentligeRegister)}
      />
    )}
  </VStack>
);

const årsakBeregningstidspunktTekst: Record<NonNullable<BeregningstidspunktInnhold['årsak']>, string> = {
  SYKEMELDINGSDATO: 'Sykemeldingsdato',
  KRAVDATO: 'Kravdato',
  DATO_PAA_LEGEERKLÆRING: 'Dato på legeerklæring',
  HENVIST_TIL_BEHANDLING: 'Henvist til behandling',
  UFØRETIDSPUNKT: 'Uføretidspunkt',
  SEKSTEN_ÅR_SOM_BEREGNINGSTIDSPUNKT: '16 år som beregningstidspunkt',
  ANNET: 'Annet',
};

const årsakYtterligereNedsattTekst: Record<
  NonNullable<BeregningstidspunktInnhold['ytterligereNedsattÅrsak']>,
  string
> = {
  SYKEMELDINGSDATO: 'Sykemeldingsdato',
  KRAVDATO: 'Kravdato',
  DATO_PAA_LEGEERKLÆRING: 'Dato på legeerklæring',
  HENVIST_TIL_BEHANDLING: 'Henvist til behandling',
  UFØRETIDSPUNKT: 'Uføretidspunkt',
  ANNET: 'Annet',
  YTTERLIGERE_NEDSATT: 'Ytterligere nedsatt',
  ØKT_UFØREGRAD: 'Økt uføregrad',
  IKKE_BETYDNING_IKKE_RELEVANT: 'Ikke betydning / ikke relevant',
};

export const ArbeidsevneVisning = ({ innhold, fom }: { innhold: ArbeidsevneInnhold; fom?: string | null }) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Oppgi arbeidsevnen som ikke er utnyttet i prosent"
      svar={formaterTilProsent(innhold.arbeidsevne)}
    />
  </VStack>
);

export const BeregningstidspunktVisning = ({ innhold }: { innhold: BeregningstidspunktInnhold }) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Datoen da arbeidsevnen ble nedsatt"
      svar={formaterDatoForFrontend(innhold.nedsattArbeidsevneDato)}
    />
    {innhold.årsak && (
      <SpørsmålOgSvar spørsmål="Årsak til beregningstidspunkt" svar={årsakBeregningstidspunktTekst[innhold.årsak]} />
    )}
    {innhold.ytterligereNedsattArbeidsevneDato && (
      <>
        {innhold.ytterligereNedsattBegrunnelse && (
          <SpørsmålOgSvar
            spørsmål="Vurder når brukeren fikk ytterligere nedsatt arbeidsevne"
            svar={innhold.ytterligereNedsattBegrunnelse}
          />
        )}
        <SpørsmålOgSvar
          spørsmål="Datoen da arbeidsevnen ble ytterligere nedsatt"
          svar={formaterDatoForFrontend(innhold.ytterligereNedsattArbeidsevneDato)}
        />
        {innhold.ytterligereNedsattÅrsak && (
          <SpørsmålOgSvar
            spørsmål="Årsak til ytterligere nedsatt tidspunkt"
            svar={årsakYtterligereNedsattTekst[innhold.ytterligereNedsattÅrsak]}
          />
        )}
      </>
    )}
  </VStack>
);

export const YrkesskadeinntektVisning = ({ innhold }: { innhold: YrkesskadeinntektInnhold }) => (
  <VStack gap="space-20">
    {innhold.yrkesskade && (
      <YrkesskadeTabell
        yrkesskader={[
          {
            ...innhold.yrkesskade,
            saksnummer: innhold.yrkesskade.saksnummer ?? undefined,
            skadedato: innhold.yrkesskade.skadedato ?? undefined,
            vedtaksdato: innhold.yrkesskade.vedtaksdato ?? undefined,
            skadeart: innhold.yrkesskade.skadeart ?? undefined,
            diagnose: innhold.yrkesskade.diagnose ?? undefined,
            skadekombinasjoner: innhold.yrkesskade.skadekombinasjoner ?? undefined,
            skadekombinasjonerTekst: innhold.yrkesskade.skadekombinasjonerTekst ?? undefined,
          },
        ]}
      />
    )}
    <SpørsmålOgSvar
      spørsmål="Begrunnelse for anslått årlig arbeidsinntekt for skadetidspunkt"
      svar={innhold.begrunnelse}
    />
    <SpørsmålOgSvar
      spørsmål="Anslått årlig arbeidsinntekt på skadetidspunkt"
      svar={formaterTilNok(innhold.antattÅrligInntekt)}
    />
  </VStack>
);

export const ManuellInntektVisning = ({ innhold }: { innhold: ManuellInntektInnhold }) => {
  const ferdigLignetPGI = innhold.ferdigLignetPGI ?? 0;
  const eøsBeløp = innhold.eøsBeløp ?? 0;
  // Ferdig lignet PGI fra registeret vinner over manuelt fastsatt inntekt. EØS-inntekt legges til uansett.
  const totalt = (ferdigLignetPGI > 0 ? ferdigLignetPGI : (innhold.beløp ?? 0)) + eøsBeløp;

  return (
    <VStack gap="space-20">
      <SpørsmålOgSvar spørsmål="Begrunnelse for endret arbeidsinntekt" svar={innhold.begrunnelse} />
      <VStack gap="space-8">
        <Label size="small">Hvilke år skal inntekt overstyres?</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell textSize="small">År</Table.HeaderCell>
              <Table.HeaderCell textSize="small">Ferdig lignet PGI</Table.HeaderCell>
              <Table.HeaderCell textSize="small">Beregnet PGI</Table.HeaderCell>
              <Table.HeaderCell textSize="small">EØS-beregnet inntekt</Table.HeaderCell>
              <Table.HeaderCell textSize="small">Totalt</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.DataCell textSize="small">{innhold.år}</Table.DataCell>
              <Table.DataCell textSize="small">
                {innhold.ferdigLignetPGI ? formaterTilNok(innhold.ferdigLignetPGI) : '-'}
              </Table.DataCell>
              <Table.DataCell textSize="small">{innhold.beløp ? formaterTilNok(innhold.beløp) : '-'}</Table.DataCell>
              <Table.DataCell textSize="small">
                {innhold.eøsBeløp ? formaterTilNok(innhold.eøsBeløp) : '-'}
              </Table.DataCell>
              <Table.DataCell textSize="small">{formaterTilNok(totalt)}</Table.DataCell>
            </Table.Row>
          </Table.Body>
        </TableStyled>
      </VStack>
    </VStack>
  );
};

export const InntektsbortfallVisning = ({ innhold }: { innhold: InntektsbortfallInnhold }) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Har brukeren rett til uttak av hel alderspensjon etter kapittel 19 og 20?"
      svar={getJaNeiEllerIkkeBesvart(innhold.rettTilUttak)}
    />
  </VStack>
);

export const BarnetilleggVisning = ({ innhold, fom }: { innhold: BarnetilleggInnhold; fom?: string | null }) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren har rett til barnetillegg for dette barnet"
      svar={innhold.begrunnelse}
    />
    {innhold.erFosterforelder != null && (
      <SpørsmålOgSvar
        spørsmål="Har fosterhjemsordningen vart i to år eller er den av varig karakter?"
        svar={getJaEllerNei(innhold.erFosterforelder)}
      />
    )}
    {innhold.erFosterforelder !== false && (
      <SpørsmålOgSvar
        spørsmål="Skal brukeren få barnetillegg for barnet?"
        svar={getJaEllerNei(innhold.harForeldreAnsvar)}
      />
    )}
    {fom && (
      <SpørsmålOgSvar
        spørsmål={innhold.harForeldreAnsvar ? 'Barnetillegget gis fra' : 'Forsørgeransvar opphører fra'}
        svar={formaterDatoForFrontend(fom)}
      />
    )}
  </VStack>
);

export const SoningVisning = ({ innhold, fom }: { innhold: SoningInnhold; fom?: string | null }) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren soner i frihet eller jobber for en arbeidsgiver utenfor anstalten, og dermed har rett til AAP under soning"
      svar={innhold.begrunnelse}
    />
    <SpørsmålOgSvar spørsmål="Skal ytelsen stoppes på grunn av soning?" svar={getJaEllerNei(innhold.skalOpphøre)} />
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
  </VStack>
);

export const HelseinstitusjonVisning = ({
  innhold,
  fom,
  erReduksjon,
}: {
  innhold: HelseinstitusjonInnhold;
  fom?: string | null;
  erReduksjon: boolean;
}) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar spørsmål="Får brukeren fri kost og losji?" svar={getJaEllerNei(innhold.faarFriKostOgLosji)} />
    {innhold.forsoergerEktefelle != null && (
      <SpørsmålOgSvar
        spørsmål="Forsørger brukeren ektefelle eller tilsvarende?"
        svar={getJaEllerNei(innhold.forsoergerEktefelle)}
      />
    )}
    {innhold.harFasteUtgifter != null && (
      <SpørsmålOgSvar
        spørsmål="Har bruker faste utgifter som er nødvendig for å beholde bolig eller eiendeler?"
        svar={getJaEllerNei(innhold.harFasteUtgifter)}
      />
    )}
    {erReduksjon && fom && (
      <SpørsmålOgSvar spørsmål="Oppgi dato for reduksjon av AAP" svar={formaterDatoForFrontend(fom)} />
    )}
  </VStack>
);
