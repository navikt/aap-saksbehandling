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
  ArbeidsevneVisning,
  ArbeidsopptrappingVisning,
  BarnetilleggVisning,
  BeregningstidspunktVisning,
  EtableringEgenVirksomhetVisning,
  FritakMeldepliktVisning,
  HelseinstitusjonVisning,
  InntektsbortfallVisning,
  ManuellInntektVisning,
  SoningVisning,
  VedtakslengdeVisning,
  YrkesskadeinntektVisning,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  tilAvslag11_27vurdering,
  tilBistandvurdering,
  tilLovvalgvurdering,
  tilStudentvurdering,
  tilSykdomvurdering,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import { AndreStatligeYtelserVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/AndreStatligeYtelserVisning';
import { BarnepensjonVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/BarnepensjonVisning';
import { ForutgåendeMedlemskapVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/ForutgaaendeMedlemskapVisning';
import { IndividuellBegrunnelseVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/IndividuellBegrunnelseVisning';
import { RefusjonskravVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/RefusjonskravVisning';
import { SamordningArbeidsgiverVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SamordningArbeidsgiverVisning';
import { SamordningGraderingVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SamordningGraderingVisning';
import { SamordningUføreVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SamordningUforeVisning';
import { SykestipendVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innhold/SykestipendVisning';
import { YrkesskadeInnholdVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/YrkesskadeInnholdVisning';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import type { ForeløpigBehandlingsutfall, SamordningGraderingGrunnlag } from 'lib/types/types';
import type { VilkårsoppsummeringPeriode } from 'lib/types/vilkaarsoppsummering';
import { Behovstype } from 'lib/utils/form';

interface Props {
  avklaringsbehovKode: string;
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
  }

  const begrunnelse = 'begrunnelse' in innhold ? innhold.begrunnelse : null;
  return begrunnelse ? <BodyLong className={styles.begrunnelse}>{begrunnelse}</BodyLong> : null;
};
