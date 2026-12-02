import type { ComponentType } from 'react';
import { Behovstype } from 'lib/utils/form';
import type { KortProps } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { ArbeidsevneKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/ArbeidsevneKort';
import { ArbeidsopptrappingKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/ArbeidsopptrappingKort';
import { BarnetilleggKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/BarnetilleggKort';
import { BeregningstidspunktKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/BeregningstidspunktKort';
import { BistandKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/BistandKort';
import { EtableringEgenVirksomhetKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/EtableringEgenVirksomhetKort';
import { ForutgåendeMedlemskapKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/ForutgåendeMedlemskapKort';
import { FritakMeldepliktKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/FritakMeldepliktKort';
import { HelseinstitusjonKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/HelseinstitusjonKort';
import { InntektsbortfallKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/InntektsbortfallKort';
import { LovvalgKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/LovvalgKort';
import { ManuellInntektKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/ManuellInntektKort';
import { OppholdskravKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/OppholdskravKort';
import { OvergangArbeidKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/OvergangArbeidKort';
import { OvergangUføreKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/OvergangUføreKort';
import { SoningKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SoningKort';
import { StudentKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/StudentKort';
import { SykdomKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SykdomKort';
import { SykepengeerstatningKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SykepengeerstatningKort';
import { Avslag11_27Kort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Avslag11_27Kort';
import { IndividuellBegrunnelseKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/IndividuellBegrunnelseKort';
import { OverstyrMeldepliktKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/OverstyrMeldepliktKort';
import { RettighetsperiodeKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/RettighetsperiodeKort';
import { SamordningAndreStatligeYtelserKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SamordningAndreStatligeYtelserKort';
import { SamordningArbeidsgiverKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SamordningArbeidsgiverKort';
import { SamordningBarnepensjonKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SamordningBarnepensjonKort';
import { SamordningGraderingKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SamordningGraderingKort';
import { SamordningRefusjonskravKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SamordningRefusjonskravKort';
import { SamordningSykestipendKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SamordningSykestipendKort';
import { SamordningUføreKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/SamordningUføreKort';
import { TekstKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TekstKort';
import { VedtakslengdeKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/VedtakslengdeKort';
import { YrkesskadeKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/YrkesskadeKort';
import { YrkesskadeinntektKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/YrkesskadeinntektKort';

const kortKomponenter: Record<string, ComponentType<KortProps>> = {
  [Behovstype.AVKLAR_SYKDOM_KODE]: SykdomKort,
  [Behovstype.AVKLAR_BISTANDSBEHOV_KODE]: BistandKort,
  [Behovstype.AVKLAR_LOVVALG_MEDLEMSKAP]: LovvalgKort,
  [Behovstype.MANUELL_OVERSTYRING_LOVVALG]: LovvalgKort,
  [Behovstype.AVKLAR_FORUTGÅENDE_MEDLEMSKAP]: ForutgåendeMedlemskapKort,
  [Behovstype.MANUELL_OVERSTYRING_MEDLEMSKAP]: ForutgåendeMedlemskapKort,
  [Behovstype.OPPHOLDSKRAV_KODE]: OppholdskravKort,
  [Behovstype.VURDER_SYKEPENGEERSTATNING_KODE]: SykepengeerstatningKort,
  [Behovstype.AVKLAR_STUDENT_KODE]: StudentKort,
  [Behovstype.AVKLAR_STUDENT_KODE_V2]: StudentKort,
  [Behovstype.OVERGANG_ARBEID]: OvergangArbeidKort,
  [Behovstype.OVERGANG_UFORE]: OvergangUføreKort,
  [Behovstype.YRKESSKADE_KODE]: YrkesskadeKort,
  [Behovstype.FRITAK_MELDEPLIKT_KODE]: FritakMeldepliktKort,
  [Behovstype.ARBEIDSOPPTRAPPING_KODE]: ArbeidsopptrappingKort,
  [Behovstype.ETABLERING_EGEN_VIRKSOMHET_KODE]: EtableringEgenVirksomhetKort,
  [Behovstype.FASTSETT_VEDTAKSLENGDE]: VedtakslengdeKort,
  [Behovstype.FASTSETT_ARBEIDSEVNE_KODE]: ArbeidsevneKort,
  [Behovstype.FASTSETT_BEREGNINGSTIDSPUNKT_KODE]: BeregningstidspunktKort,
  [Behovstype.FASTSETT_YRKESSKADEINNTEKT]: YrkesskadeinntektKort,
  [Behovstype.FASTSETT_MANUELL_INNTEKT]: ManuellInntektKort,
  [Behovstype.VURDER_INNTEKTSBORTFALL]: InntektsbortfallKort,
  [Behovstype.AVKLAR_BARNETILLEGG_KODE]: BarnetilleggKort,
  [Behovstype.AVKLAR_SONINGSFORRHOLD]: SoningKort,
  [Behovstype.AVKLAR_HELSEINSTITUSJON]: HelseinstitusjonKort,
  [Behovstype.VURDER_AVSLAG_11_27]: Avslag11_27Kort,
  [Behovstype.SYKDOMSVURDERING_BREV_KODE]: IndividuellBegrunnelseKort,
  [Behovstype.OVERSTYR_IKKE_OPPFYLT_MELDEPLIKT_KODE]: OverstyrMeldepliktKort,
  [Behovstype.VURDER_RETTIGHETSPERIODE]: RettighetsperiodeKort,
  [Behovstype.AVKLAR_SAMORDNING_ANDRE_STATLIGE_YTELSER]: SamordningAndreStatligeYtelserKort,
  [Behovstype.AVKLAR_SAMORDNING_ARBEIDSGIVER]: SamordningArbeidsgiverKort,
  [Behovstype.AVKLAR_SAMORDNING_BARNEPENSJON_KODE]: SamordningBarnepensjonKort,
  [Behovstype.AVKLAR_SAMORDNING_GRADERING]: SamordningGraderingKort,
  [Behovstype.SAMORDNING_REFUSJONS_KRAV]: SamordningRefusjonskravKort,
  [Behovstype.AVKLAR_SAMORDNING_SYKESTIPEND_KODE]: SamordningSykestipendKort,
  [Behovstype.AVKLAR_SAMORDNING_UFORE]: SamordningUføreKort,
};

/** Velger kortkomponent etter avklaringsbehovkode. Ukjente koder vises som tekst. */
export function hentKortKomponent(avklaringsbehovKode: string): ComponentType<KortProps> {
  return kortKomponenter[avklaringsbehovKode] ?? TekstKort;
}
