'use client';

import { BodyLong } from '@navikt/ds-react';
import { LovvalgOgMedlemskapTidligereVurdering } from 'components/behandlinger/lovvalg/lovvalgogmedlemskapperiodisert/LovvalgOgMedlemskapTidligereVurdering';
import { OppholdskravTidligereVurdering } from 'components/behandlinger/oppholdskrav/OppholdskravTidligereVurdering';
import { Avslag11_27TidligereVurdering } from 'components/behandlinger/samordning/avslag11_27/avslag11_27tidligerevurdering/Avslag11_27TidligereVurdering';
import { BistandsbehovTidligereVurdering } from 'components/behandlinger/sykdom/bistandsbehov/BistandsbehovTidligereVurdering';
import { OvergangArbeidTidligereVurdering } from 'components/behandlinger/sykdom/overgangarbeid/OvergangArbeidTidligereVurderinger';
import { OvergangUforeTidligereVurdering } from 'components/behandlinger/sykdom/overgangufore/OvergangUforeTidligereVurdering';
import { VedtattStudentVurderinger } from 'components/behandlinger/sykdom/student/studentvurdering/VedtattStudentVurderinger';
import { TidligereSykdomsvurdering } from 'components/behandlinger/sykdom/sykdomsvurdering/TidligereSykdomsvurdering';
import { OppholdskravSykepengererstatninbgTidligereVurdering } from 'components/behandlinger/sykdom/vurdersykepengeerstatning/SykepengererstatningTidligereVurdering';
import {
  tilAvslag11_27vurdering,
  tilBistandvurdering,
  tilLovvalgvurdering,
  tilStudentvurdering,
  tilSykdomvurdering,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import { AndreStatligeYtelserVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/AndreStatligeYtelserVisning';
import { ArbeidsevneVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/ArbeidsevneVisning';
import { ArbeidsopptrappingVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/ArbeidsopptrappingVisning';
import { BarnepensjonVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/BarnepensjonVisning';
import { BarnetilleggVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/BarnetilleggVisning';
import { BeregningstidspunktVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/BeregningstidspunktVisning';
import { EtableringEgenVirksomhetVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/EtableringEgenVirksomhetVisning';
import { ForutgåendeMedlemskapVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/ForutgaaendeMedlemskapVisning';
import { FritakMeldepliktVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/FritakMeldepliktVisning';
import { HelseinstitusjonVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/HelseinstitusjonVisning';
import { IndividuellBegrunnelseVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/IndividuellBegrunnelseVisning';
import { InntektsbortfallVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/InntektsbortfallVisning';
import { ManuellInntektVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/ManuellInntektVisning';
import { RefusjonskravVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/RefusjonskravVisning';
import { SamordningArbeidsgiverVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SamordningArbeidsgiverVisning';
import { SamordningGraderingVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SamordningGraderingVisning';
import { SamordningUføreVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SamordningUforeVisning';
import { SoningVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SoningVisning';
import { SykestipendVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SykestipendVisning';
import { VedtakslengdeVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/VedtakslengdeVisning';
import { YrkesskadeinntektVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/YrkesskadeinntektVisning';
import { YrkesskadeInnholdVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/YrkesskadeInnholdVisning';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import type { ForeløpigBehandlingsutfall, SamordningGraderingGrunnlag } from 'lib/types/types';
import type { VilkårsoppsummeringKort, VilkårsoppsummeringPeriode } from 'lib/types/vilkaarsoppsummering';
import { Behovstype } from 'lib/utils/form';
import { exhaustiveCheck } from 'lib/utils/typescript';

interface Props {
  avklaringsbehovKode: VilkårsoppsummeringKort['avklaringsbehovKode'];
  periode: Pick<VilkårsoppsummeringPeriode, 'innhold' | 'fom' | 'tom' | 'status'>;
  foreløpigBehandlingsutfall?: ForeløpigBehandlingsutfall;
  samordningGrunnlag?: SamordningGraderingGrunnlag;
}

export const Vilkårsinnhold = ({
  avklaringsbehovKode,
  periode: { innhold, fom, tom, status },
  foreløpigBehandlingsutfall,
  samordningGrunnlag,
}: Props) => {
  switch (avklaringsbehovKode) {
    case Behovstype.AVKLAR_SYKDOM_KODE:
      if (innhold.type === 'SykdomInnhold') {
        return <TidligereSykdomsvurdering vurdering={tilSykdomvurdering(innhold, { fom, tom })} />;
      }
      break;
    case Behovstype.AVKLAR_BISTANDSBEHOV_KODE:
      if (innhold.type === 'BistandInnhold') {
        return <BistandsbehovTidligereVurdering vurdering={tilBistandvurdering(innhold, { fom, tom })} />;
      }
      break;
    case Behovstype.AVKLAR_LOVVALG_MEDLEMSKAP:
    case Behovstype.MANUELL_OVERSTYRING_LOVVALG:
      if (innhold.type === 'LovvalgMedlemskapInnhold') {
        return <LovvalgOgMedlemskapTidligereVurdering vurdering={tilLovvalgvurdering(innhold, { fom, tom })} />;
      }
      break;
    case Behovstype.AVKLAR_FORUTGÅENDE_MEDLEMSKAP:
    case Behovstype.MANUELL_OVERSTYRING_MEDLEMSKAP:
      if (innhold.type === 'ForutgåendeMedlemskapInnhold') {
        return <ForutgåendeMedlemskapVisning innhold={innhold} fom={fom} />;
      }
      break;
    case Behovstype.OPPHOLDSKRAV_KODE:
      if (innhold.type === 'OppholdskravInnhold') {
        return (
          <OppholdskravTidligereVurdering
            fraDato={fom ?? ''}
            begrunnelse={innhold.begrunnelse}
            land={innhold.land}
            oppfyller={innhold.oppfylt}
          />
        );
      }
      break;
    case Behovstype.VURDER_SYKEPENGEERSTATNING_KODE:
      if (innhold.type === 'SykepengeerstatningInnhold') {
        return (
          <OppholdskravSykepengererstatninbgTidligereVurdering
            fraDato={fom ?? ''}
            begrunnelse={innhold.begrunnelse}
            grunn={innhold.grunn}
            oppfyller={innhold.harRettPå}
          />
        );
      }
      break;
    case Behovstype.AVKLAR_STUDENT_KODE:
    case Behovstype.AVKLAR_STUDENT_KODE_V2:
      if (innhold.type === 'StudentInnhold') {
        return <VedtattStudentVurderinger vurdering={tilStudentvurdering(innhold, { fom, tom })} />;
      }
      break;
    case Behovstype.OVERGANG_ARBEID:
      if (innhold.type === 'OvergangArbeidInnhold') {
        return (
          <OvergangArbeidTidligereVurdering
            fraDato={fom ?? ''}
            tilDato={tom}
            begrunnelse={innhold.begrunnelse}
            oppfyller={innhold.brukerRettPåAAP}
          />
        );
      }
      break;
    case Behovstype.OVERGANG_UFORE:
      if (innhold.type === 'OvergangUføreInnhold') {
        return (
          <OvergangUforeTidligereVurdering
            fraDato={fom ?? ''}
            begrunnelse={innhold.begrunnelse}
            brukerHarSøktOmUføretrygd={innhold.brukerHarSøktOmUføretrygd}
            brukerHarFåttVedtakOmUføretrygd={innhold.brukerHarFåttVedtakOmUføretrygd}
            brukerRettPåAAP={innhold.brukerRettPåAAP}
          />
        );
      }
      break;
    case Behovstype.YRKESSKADE_KODE:
      if (innhold.type === 'YrkesskadeInnhold') {
        return <YrkesskadeInnholdVisning innhold={innhold} />;
      }
      break;
    case Behovstype.FRITAK_MELDEPLIKT_KODE:
      if (innhold.type === 'FritakMeldepliktInnhold') {
        return <FritakMeldepliktVisning innhold={innhold} fom={fom} />;
      }
      break;
    case Behovstype.ARBEIDSOPPTRAPPING_KODE:
      if (innhold.type === 'ArbeidsopptrappingInnhold') {
        return <ArbeidsopptrappingVisning innhold={innhold} fom={fom} />;
      }
      break;
    case Behovstype.ETABLERING_EGEN_VIRKSOMHET_KODE:
      if (innhold.type === 'EtableringEgenVirksomhetInnhold') {
        return <EtableringEgenVirksomhetVisning innhold={innhold} fom={fom} />;
      }
      break;
    case Behovstype.FASTSETT_VEDTAKSLENGDE:
      if (innhold.type === 'VedtakslengdeInnhold') {
        return <VedtakslengdeVisning innhold={innhold} />;
      }
      break;
    case Behovstype.FASTSETT_ARBEIDSEVNE_KODE:
      if (innhold.type === 'ArbeidsevneInnhold') {
        return <ArbeidsevneVisning innhold={innhold} fom={fom} />;
      }
      break;
    case Behovstype.FASTSETT_BEREGNINGSTIDSPUNKT_KODE:
      if (innhold.type === 'BeregningstidspunktInnhold') {
        return <BeregningstidspunktVisning innhold={innhold} />;
      }
      break;
    case Behovstype.FASTSETT_YRKESSKADEINNTEKT:
      if (innhold.type === 'YrkesskadeinntektInnhold') {
        return <YrkesskadeinntektVisning innhold={innhold} />;
      }
      break;
    case Behovstype.FASTSETT_MANUELL_INNTEKT:
      if (innhold.type === 'ManuellInntektInnhold') {
        return <ManuellInntektVisning innhold={innhold} />;
      }
      break;
    case Behovstype.VURDER_INNTEKTSBORTFALL:
      if (innhold.type === 'InntektsbortfallInnhold') {
        return <InntektsbortfallVisning innhold={innhold} />;
      }
      break;
    case Behovstype.AVKLAR_BARNETILLEGG_KODE:
      if (innhold.type === 'BarnetilleggInnhold') {
        return <BarnetilleggVisning innhold={innhold} fom={fom} />;
      }
      break;
    case Behovstype.AVKLAR_SONINGSFORRHOLD:
      if (innhold.type === 'SoningInnhold') {
        return <SoningVisning innhold={innhold} fom={fom} />;
      }
      break;
    case Behovstype.AVKLAR_HELSEINSTITUSJON:
      if (innhold.type === 'HelseinstitusjonInnhold') {
        return <HelseinstitusjonVisning innhold={innhold} fom={fom} erReduksjon={status === 'REDUKSJON'} />;
      }
      break;
    case Behovstype.VURDER_AVSLAG_11_27:
      if (innhold.type === 'Avslag11_27Innhold') {
        return <Avslag11_27TidligereVurdering vurdering={tilAvslag11_27vurdering(innhold)} />;
      }
      break;
    case Behovstype.SYKDOMSVURDERING_BREV_KODE:
      if ('begrunnelse' in innhold) {
        return (
          <IndividuellBegrunnelseVisning
            begrunnelse={innhold.begrunnelse}
            foreløpigBehandlingsutfall={foreløpigBehandlingsutfall}
          />
        );
      }
      break;
    case Behovstype.AVKLAR_SAMORDNING_ANDRE_STATLIGE_YTELSER:
      if (innhold.type === 'AndreStatligeYtelserInnhold') {
        return <AndreStatligeYtelserVisning innhold={innhold} />;
      }
      break;
    case Behovstype.AVKLAR_SAMORDNING_ARBEIDSGIVER:
      if (innhold.type === 'SamordningArbeidsgiverInnhold') {
        return <SamordningArbeidsgiverVisning innhold={innhold} />;
      }
      break;
    case Behovstype.AVKLAR_SAMORDNING_BARNEPENSJON_KODE:
      if (innhold.type === 'BarnepensjonInnhold') {
        return <BarnepensjonVisning innhold={innhold} />;
      }
      break;
    case Behovstype.AVKLAR_SAMORDNING_GRADERING:
      if (innhold.type === 'SamordningGraderingInnhold') {
        return <SamordningGraderingVisning innhold={innhold} grunnlag={samordningGrunnlag} />;
      }
      break;
    case Behovstype.SAMORDNING_REFUSJONS_KRAV:
      if (innhold.type === 'RefusjonskravInnhold') {
        return <RefusjonskravVisning innhold={innhold} />;
      }
      break;
    case Behovstype.AVKLAR_SAMORDNING_SYKESTIPEND_KODE:
      if (innhold.type === 'SykestipendInnhold') {
        return <SykestipendVisning innhold={innhold} />;
      }
      break;
    case Behovstype.AVKLAR_SAMORDNING_UFORE:
      if (innhold.type === 'SamordningUføreInnhold') {
        return <SamordningUføreVisning innhold={innhold} />;
      }
      break;
    case Behovstype.VURDER_BRUDD_11_7_KODE:
    case Behovstype.VENTE_PÅ_FRIST_FORHÅNDSVARSEL_BRUDD_AKTIVITETSPLIKT:
    case Behovstype.VURDER_BRUDD_11_9_KODE:
    case Behovstype.AVBRYT_AKTIVITETSPLIKTBEHANDLING:
    case Behovstype.OVERSTYR_IKKE_OPPFYLT_MELDEPLIKT_KODE:
    case Behovstype.EFFEKTUER_11_7_KODE:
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
    case Behovstype.VURDER_FORMKRAV:
    case Behovstype.FASTSETT_BEHANDLENDE_ENHET:
    case Behovstype.VURDER_KLAGE_KONTOR:
    case Behovstype.VURDER_KLAGE_NAY:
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
      break;
    default:
      return exhaustiveCheck(avklaringsbehovKode);
  }

  const begrunnelse = 'begrunnelse' in innhold ? innhold.begrunnelse : null;
  return begrunnelse ? <BodyLong className={styles.begrunnelse}>{begrunnelse}</BodyLong> : null;
};
