'use client';

import { Aktivitetsplikt11_7Oppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Aktivitetsplikt11_7Oppsummering';
import { Aktivitetsplikt11_9Oppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Aktivitetsplikt11_9Oppsummering';
import { AndreStatligeYtelserOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/AndreStatligeYtelserOppsummering';
import { ArbeidsevneOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/ArbeidsevneOppsummering';
import { ArbeidsopptrappingOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/ArbeidsopptrappingOppsummering';
import { Avslag11_27Oppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Avslag11_27Oppsummering';
import { BarnepensjonOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/BarnepensjonOppsummering';
import { BarnetilleggOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/BarnetilleggOppsummering';
import { BeregningstidspunktOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/BeregningstidspunktOppsummering';
import { BistandOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/BistandOppsummering';
import { EtableringEgenVirksomhetOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/EtableringEgenVirksomhetOppsummering';
import { FormkravOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/FormkravOppsummering';
import { ForutgåendeMedlemskapOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/ForutgaaendeMedlemskapOppsummering';
import { MeldepliktOverstyringOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/MeldepliktOverstyringOppsummering';
import { FritakMeldepliktOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/FritakMeldepliktOppsummering';
import { HelseinstitusjonOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/HelseinstitusjonOppsummering';
import { IndividuellBegrunnelseOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/IndividuellBegrunnelseOppsummering';
import { InntektsbortfallOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/InntektsbortfallOppsummering';
import { KlagevurderingOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/KlagevurderingOppsummering';
import { LovvalgOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/LovvalgOppsummering';
import { ManuellInntektOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/ManuellInntektOppsummering';
import { OppholdskravOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/OppholdskravOppsummering';
import { OvergangArbeidOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/OvergangArbeidOppsummering';
import { OvergangUforeOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/OvergangUforeOppsummering';
import { RefusjonskravOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/RefusjonskravOppsummering';
import { SamordningArbeidsgiverOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/SamordningArbeidsgiverOppsummering';
import { SamordningGraderingOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/SamordningGraderingOppsummering';
import { SamordningUføreOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/SamordningUforeOppsummering';
import { SoningOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/SoningOppsummering';
import { StudentOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/StudentOppsummering';
import { SykdomOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/SykdomOppsummering';
import { SykepengeerstatningOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/SykepengeerstatningOppsummering';
import { SykestipendOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/SykestipendOppsummering';
import { TekstOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/TekstOppsummering';
import { VedtakslengdeOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/VedtakslengdeOppsummering';
import { YrkesskadeOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/YrkesskadeOppsummering';
import { YrkesskadeinntektOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/YrkesskadeinntektOppsummering';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { Behovstype } from 'lib/utils/form';
import { exhaustiveCheck } from 'lib/utils/typescript';

interface Props {
  avklaringsbehov: AvklaringsbehovVurdering;
}

export const Vilkårsinnhold = ({ avklaringsbehov }: Props) => {
  switch (avklaringsbehov.avklaringsbehovKode) {
    case Behovstype.AVKLAR_SYKDOM_KODE:
      return <SykdomOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_BISTANDSBEHOV_KODE:
      return <BistandOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_LOVVALG_MEDLEMSKAP:
    case Behovstype.MANUELL_OVERSTYRING_LOVVALG:
      return <LovvalgOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_FORUTGÅENDE_MEDLEMSKAP:
    case Behovstype.MANUELL_OVERSTYRING_MEDLEMSKAP:
      return <ForutgåendeMedlemskapOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.OPPHOLDSKRAV_KODE:
      return <OppholdskravOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.VURDER_SYKEPENGEERSTATNING_KODE:
      return <SykepengeerstatningOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_STUDENT_KODE:
    case Behovstype.AVKLAR_STUDENT_KODE_V2:
      return <StudentOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.OVERGANG_ARBEID:
      return <OvergangArbeidOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.OVERGANG_UFORE:
      return <OvergangUforeOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.YRKESSKADE_KODE:
      return <YrkesskadeOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.FRITAK_MELDEPLIKT_KODE:
      return <FritakMeldepliktOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.OVERSTYR_IKKE_OPPFYLT_MELDEPLIKT_KODE:
      return <MeldepliktOverstyringOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.ARBEIDSOPPTRAPPING_KODE:
      return <ArbeidsopptrappingOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.ETABLERING_EGEN_VIRKSOMHET_KODE:
      return <EtableringEgenVirksomhetOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.FASTSETT_VEDTAKSLENGDE:
      return <VedtakslengdeOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.FASTSETT_ARBEIDSEVNE_KODE:
      return <ArbeidsevneOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.FASTSETT_BEREGNINGSTIDSPUNKT_KODE:
      return <BeregningstidspunktOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.FASTSETT_YRKESSKADEINNTEKT:
      return <YrkesskadeinntektOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.FASTSETT_MANUELL_INNTEKT:
      return <ManuellInntektOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.VURDER_INNTEKTSBORTFALL:
      return <InntektsbortfallOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_BARNETILLEGG_KODE:
      return <BarnetilleggOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_SONINGSFORRHOLD:
      return <SoningOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_HELSEINSTITUSJON:
      return <HelseinstitusjonOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.VURDER_AVSLAG_11_27:
      return <Avslag11_27Oppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.SYKDOMSVURDERING_BREV_KODE:
      return <IndividuellBegrunnelseOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_SAMORDNING_ANDRE_STATLIGE_YTELSER:
      return <AndreStatligeYtelserOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_SAMORDNING_ARBEIDSGIVER:
      return <SamordningArbeidsgiverOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_SAMORDNING_BARNEPENSJON_KODE:
      return <BarnepensjonOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_SAMORDNING_GRADERING:
      return <SamordningGraderingOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.SAMORDNING_REFUSJONS_KRAV:
      return <RefusjonskravOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_SAMORDNING_SYKESTIPEND_KODE:
      return <SykestipendOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.AVKLAR_SAMORDNING_UFORE:
      return <SamordningUføreOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.VURDER_BRUDD_11_7_KODE:
    case Behovstype.EFFEKTUER_11_7_KODE:
      return <Aktivitetsplikt11_7Oppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.VURDER_BRUDD_11_9_KODE:
      return <Aktivitetsplikt11_9Oppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.VURDER_FORMKRAV:
      return <FormkravOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    case Behovstype.VURDER_KLAGE_KONTOR:
    case Behovstype.VURDER_KLAGE_NAY:
      return <KlagevurderingOppsummering avklaringsbehovVurdering={avklaringsbehov} />;

    case Behovstype.VENTE_PÅ_FRIST_FORHÅNDSVARSEL_BRUDD_AKTIVITETSPLIKT:
    case Behovstype.VURDER_SØKNAD_UTENLANDSOPPHOLD_KODE:
    case Behovstype.AVBRYT_AKTIVITETSPLIKTBEHANDLING:
    case Behovstype.FORHÅNDSVARSEL_AKTIVITETSPLIKT_KODE:
    case Behovstype.VENTE_PÅ_FIRST_EFFEKTUER_11_7_KODE:
    case Behovstype.AVKLAR_UTENLANDSK_MEDLEMSKAP_KODE:
    case Behovstype.VENTE_PÅ_KLAGE_IMPLEMENTASJON_KODE:
    case Behovstype.SAMORDNING_VENT_VIRKNINGSTIDSPUNKT_KODE:
    case Behovstype.REFUSJON_KRAV_KODE:
    case Behovstype.VURDER_TREKK_AV_SØKNAD_KODE:
    case Behovstype.VURDER_RETTIGHETSPERIODE:
    case Behovstype.AVBRYT_REVURDERING_KODE:
    case Behovstype.VURDER_KRAV_KODE:
    case Behovstype.AVKLAR_STØNADSPERIODE_KODE:
    case Behovstype.SKRIV_VEDTAKSBREV_SAKSBEHANDLER_KODE:
    case Behovstype.SKRIV_BREV_KODE:
    case Behovstype.SKRIV_VEDTAKSBREV_KODE:
    case Behovstype.SKRIV_FORHÅNDSVARSEL_AKTIVITETSPLIKT_BREV_KODE:
    case Behovstype.BEKREFT_VURDERINGER_OPPFØLGING:
    case Behovstype.FORESLÅ_VEDTAK_VEDTAKSLENGDE:
    case Behovstype.FORESLÅ_UTTAK_KODE:
    case Behovstype.KVALITETSSIKRING_KODE:
    case Behovstype.FORESLÅ_VEDTAK_KODE:
    case Behovstype.FATTE_VEDTAK_KODE:
    case Behovstype.FASTSETT_PÅKLAGET_BEHANDLING:
    case Behovstype.FASTSETT_BEHANDLENDE_ENHET:
    case Behovstype.EFFEKTUER_AVVIST_FORMKRAV_KODE:
    case Behovstype.SKRIV_FORHÅNDSVARSEL_KLAGE_FORMKRAV_BREV_KODE:
    case Behovstype.KLAGE_OPPSUMMERING:
    case Behovstype.VENTER_PÅ_UTTALELSE_KLAGE_FORHÅNDSVARSEL_KODE:
    case Behovstype.HÅNDTER_SVAR_FRA_ANDREINSTANS:
    case Behovstype.FASTSETT_FULLMEKTIG:
    case Behovstype.TREKK_KLAGE_KODE:
    case Behovstype.AVKLAR_OPPFØLGINGSBEHOV_LOKALKONTOR:
    case Behovstype.AVKLAR_OPPFØLGINGSBEHOV_NAY:
    case Behovstype.VENTER_PÅ_OPPFØLGING_LOKALKONTOR_KODE:
    case Behovstype.VENTER_PÅ_OPPFØLGING_NAY_KODE:
    case Behovstype.MANUELT_SATT_PÅ_VENT_KODE:
    case Behovstype.BESTILL_BREV_KODE:
    case Behovstype.BESTILL_LEGEERKLÆRING_KODE:
    case Behovstype.OPPRETT_HENDELSE_PÅ_SAK_KODE:
    case Behovstype.VURDER_TILBAKEKREVING_KODE:
    case Behovstype.VURDER_TILBAKEKREVING_BESLUTTER_KODE:
      return <TekstOppsummering avklaringsbehovVurdering={avklaringsbehov} />;
    default:
      return exhaustiveCheck(avklaringsbehov.avklaringsbehovKode);
  }
};
