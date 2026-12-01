import { AvklaringsbehovKode } from 'lib/types/types';
import { Behovstype } from 'lib/utils/form';

interface Props {
  behandlingsreferanse: string;
  definisjon: AvklaringsbehovKode;
}

export const OppsummeringMedDataFetching = async ({ behandlingsreferanse, definisjon }: Props) => {
  const grunnlag = await hentGrunnlagForDefinisjon(definisjon);
  console.log(grunnlag);

  // TODO Basert på definisjon så må vi rendre korrekt oppsummeringskomponent, Thao jobber med dette så må syes inn.
  return (
    <div>
      Dette er en oppsummering fra server siden for {definisjon} ({behandlingsreferanse}).
    </div>
  );
};

/**
 * TODO Her må vi gjøre API-kall for å hente ut grunnlag for definisjon
 */
async function hentGrunnlagForDefinisjon(definisjon: AvklaringsbehovKode) {
  switch (definisjon) {
    case Behovstype.VURDER_BRUDD_11_7_KODE:
      break;
    case Behovstype.VENTE_PÅ_FRIST_FORHÅNDSVARSEL_BRUDD_AKTIVITETSPLIKT:
      break;
    case Behovstype.VURDER_BRUDD_11_9_KODE:
      break;
    case Behovstype.AVBRYT_AKTIVITETSPLIKTBEHANDLING:
      break;
    case Behovstype.VURDER_SØKNAD_UTENLANDSOPPHOLD_KODE:
      break;
    case Behovstype.AVKLAR_STUDENT_KODE:
      break;
    case Behovstype.OVERSTYR_IKKE_OPPFYLT_MELDEPLIKT_KODE:
      break;
    case Behovstype.FASTSETT_ARBEIDSEVNE_KODE:
      break;
    case Behovstype.FRITAK_MELDEPLIKT_KODE:
      break;
    case Behovstype.AVKLAR_BISTANDSBEHOV_KODE:
      break;
    case Behovstype.VURDER_SYKEPENGEERSTATNING_KODE:
      break;
    case Behovstype.FASTSETT_BEREGNINGSTIDSPUNKT_KODE:
      break;
    case Behovstype.AVKLAR_BARNETILLEGG_KODE:
      break;
    case Behovstype.AVKLAR_SONINGSFORRHOLD:
      break;
    case Behovstype.AVKLAR_HELSEINSTITUSJON:
      break;
    case Behovstype.AVKLAR_SAMORDNING_GRADERING:
      break;
    case Behovstype.YRKESSKADE_KODE:
      break;
    case Behovstype.FASTSETT_YRKESSKADEINNTEKT:
      break;
    case Behovstype.EFFEKTUER_11_7_KODE:
      break;
    case Behovstype.FORHÅNDSVARSEL_AKTIVITETSPLIKT_KODE:
      break;
    case Behovstype.AVKLAR_LOVVALG_MEDLEMSKAP:
      break;
    case Behovstype.VENTE_PÅ_FIRST_EFFEKTUER_11_7_KODE:
      break;
    case Behovstype.AVKLAR_UTENLANDSK_MEDLEMSKAP_KODE:
      break;
    case Behovstype.AVKLAR_FORUTGÅENDE_MEDLEMSKAP:
      break;
    case Behovstype.MANUELL_OVERSTYRING_LOVVALG:
      break;
    case Behovstype.MANUELL_OVERSTYRING_MEDLEMSKAP:
      break;
    case Behovstype.VENTE_PÅ_KLAGE_IMPLEMENTASJON_KODE:
      break;
    case Behovstype.AVKLAR_SAMORDNING_UFORE:
      break;
    case Behovstype.SAMORDNING_VENT_VIRKNINGSTIDSPUNKT_KODE:
      break;
    case Behovstype.REFUSJON_KRAV_KODE:
      break;
    case Behovstype.AVKLAR_SAMORDNING_ANDRE_STATLIGE_YTELSER:
      break;
    case Behovstype.VURDER_TREKK_AV_SØKNAD_KODE:
      break;
    case Behovstype.VURDER_RETTIGHETSPERIODE:
      break;
    case Behovstype.AVKLAR_SAMORDNING_ARBEIDSGIVER:
      break;
    case Behovstype.OVERGANG_UFORE:
      break;
    case Behovstype.OVERGANG_ARBEID:
      break;
    case Behovstype.AVBRYT_REVURDERING_KODE:
      break;
    case Behovstype.AVKLAR_SAMORDNING_SYKESTIPEND_KODE:
      break;
    case Behovstype.OPPHOLDSKRAV_KODE:
      break;
    case Behovstype.AVKLAR_SAMORDNING_BARNEPENSJON_KODE:
      break;
    case Behovstype.AVKLAR_STUDENT_KODE_V2:
      break;
    case Behovstype.VURDER_KRAV_KODE:
      break;
    case Behovstype.AVKLAR_STØNADSPERIODE_KODE:
      break;
    case Behovstype.VURDER_INNTEKTSBORTFALL:
      break;
    case Behovstype.SKRIV_VEDTAKSBREV_SAKSBEHANDLER_KODE:
      break;
    case Behovstype.VURDER_AVSLAG_11_27:
      break;
    case Behovstype.SKRIV_BREV_KODE:
      break;
    case Behovstype.SKRIV_VEDTAKSBREV_KODE:
      break;
    case Behovstype.SKRIV_FORHÅNDSVARSEL_AKTIVITETSPLIKT_BREV_KODE:
      break;
    case Behovstype.SYKDOMSVURDERING_BREV_KODE:
      break;
    case Behovstype.BEKREFT_VURDERINGER_OPPFØLGING:
      break;
    case Behovstype.SAMORDNING_REFUSJONS_KRAV:
      break;
    case Behovstype.ARBEIDSOPPTRAPPING_KODE:
      break;
    case Behovstype.ETABLERING_EGEN_VIRKSOMHET_KODE:
      break;
    case Behovstype.FASTSETT_VEDTAKSLENGDE:
      break;
    case Behovstype.FORESLÅ_VEDTAK_VEDTAKSLENGDE:
      break;
    case Behovstype.FORESLÅ_UTTAK_KODE:
      break;
    case Behovstype.KVALITETSSIKRING_KODE:
      break;
    case Behovstype.FORESLÅ_VEDTAK_KODE:
      break;
    case Behovstype.FATTE_VEDTAK_KODE:
      break;
    case Behovstype.FASTSETT_PÅKLAGET_BEHANDLING:
      break;
    case Behovstype.VURDER_FORMKRAV:
      break;
    case Behovstype.FASTSETT_BEHANDLENDE_ENHET:
      break;
    case Behovstype.VURDER_KLAGE_KONTOR:
      break;
    case Behovstype.VURDER_KLAGE_NAY:
      break;
    case Behovstype.EFFEKTUER_AVVIST_FORMKRAV_KODE:
      break;
    case Behovstype.SKRIV_FORHÅNDSVARSEL_KLAGE_FORMKRAV_BREV_KODE:
      break;
    case Behovstype.KLAGE_OPPSUMMERING:
      break;
    case Behovstype.VENTER_PÅ_UTTALELSE_KLAGE_FORHÅNDSVARSEL_KODE:
      break;
    case Behovstype.HÅNDTER_SVAR_FRA_ANDREINSTANS:
      break;
    case Behovstype.FASTSETT_FULLMEKTIG:
      break;
    case Behovstype.TREKK_KLAGE_KODE:
      break;
    case Behovstype.FASTSETT_MANUELL_INNTEKT:
      break;
    case Behovstype.AVKLAR_OPPFØLGINGSBEHOV_LOKALKONTOR:
      break;
    case Behovstype.AVKLAR_OPPFØLGINGSBEHOV_NAY:
      break;
    case Behovstype.VENTER_PÅ_OPPFØLGING_LOKALKONTOR_KODE:
      break;
    case Behovstype.VENTER_PÅ_OPPFØLGING_NAY_KODE:
      break;
    case Behovstype.MANUELT_SATT_PÅ_VENT_KODE:
      break;
    case Behovstype.BESTILL_BREV_KODE:
      break;
    case Behovstype.BESTILL_LEGEERKLÆRING_KODE:
      break;
    case Behovstype.OPPRETT_HENDELSE_PÅ_SAK_KODE:
      break;
    case Behovstype.VURDER_TILBAKEKREVING_KODE:
      break;
    case Behovstype.VURDER_TILBAKEKREVING_BESLUTTER_KODE:
      break;
    case Behovstype.AVKLAR_SYKDOM_KODE:
      return null;
  }
}
