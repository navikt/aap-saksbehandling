import type { components } from 'lib/types/schema';

export type Vilkårsoppsummering =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.vilkaarsoppsummering.VilkårsoppsummeringResponse'];

export type AvklaringsbehovVurdering =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.vilkaarsoppsummering.AvklaringsbehovVurderingerDto'];

export type PeriodeVurdering =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.vilkaarsoppsummering.PeriodevurderingDto'];

export type PeriodevurderingStatus = NonNullable<
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.vilkaarsoppsummering.PeriodevurderingDto']['status']
>;

export type SamordningGraderingOppsummeringGrunnlag =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.vilkaarsoppsummering.SamordningGraderingOppsummeringGrunnlagDto'];

type Pakke = 'no.nav.aap.behandlingsflyt.behandling.vilkaarsoppsummering';

export type VurderingInnhold = components['schemas'][`${Pakke}.VurderingInnhold`];
export type SykdomInnhold = components['schemas'][`${Pakke}.SykdomInnhold`];
export type BistandInnhold = components['schemas'][`${Pakke}.BistandInnhold`];
export type TekstInnhold = components['schemas'][`${Pakke}.TekstInnhold`];
export type LovvalgMedlemskapInnhold = components['schemas'][`${Pakke}.LovvalgMedlemskapInnhold`];
export type ForutgåendeMedlemskapInnhold = components['schemas'][`${Pakke}.ForutgåendeMedlemskapInnhold`];
export type OppholdskravInnhold = components['schemas'][`${Pakke}.OppholdskravInnhold`];
export type SykepengeerstatningInnhold = components['schemas'][`${Pakke}.SykepengeerstatningInnhold`];
export type StudentInnhold = components['schemas'][`${Pakke}.StudentInnhold`];
export type OvergangArbeidInnhold = components['schemas'][`${Pakke}.OvergangArbeidInnhold`];
export type OvergangUføreInnhold = components['schemas'][`${Pakke}.OvergangUføreInnhold`];
export type YrkesskadeInnhold = components['schemas'][`${Pakke}.YrkesskadeInnhold`];
export type FritakMeldepliktInnhold = components['schemas'][`${Pakke}.FritakMeldepliktInnhold`];
export type MeldepliktOverstyringInnhold = components['schemas'][`${Pakke}.MeldepliktOverstyringInnhold`];
export type ArbeidsopptrappingInnhold = components['schemas'][`${Pakke}.ArbeidsopptrappingInnhold`];
export type EtableringEgenVirksomhetInnhold = components['schemas'][`${Pakke}.EtableringEgenVirksomhetInnhold`];
export type VedtakslengdeInnhold = components['schemas'][`${Pakke}.VedtakslengdeInnhold`];
export type ArbeidsevneInnhold = components['schemas'][`${Pakke}.ArbeidsevneInnhold`];
export type BeregningstidspunktInnhold = components['schemas'][`${Pakke}.BeregningstidspunktInnhold`];
export type YrkesskadeinntektInnhold = components['schemas'][`${Pakke}.YrkesskadeinntektInnhold`];
export type ManuellInntektInnhold = components['schemas'][`${Pakke}.ManuellInntektInnhold`];
export type InntektsbortfallInnhold = components['schemas'][`${Pakke}.InntektsbortfallInnhold`];
export type BarnetilleggInnhold = components['schemas'][`${Pakke}.BarnetilleggInnhold`];
export type SoningInnhold = components['schemas'][`${Pakke}.SoningInnhold`];
export type HelseinstitusjonInnhold = components['schemas'][`${Pakke}.HelseinstitusjonInnhold`];
export type Avslag11_27Innhold = components['schemas'][`${Pakke}.Avslag11_27Innhold`];
export type SamordningGraderingInnhold = components['schemas'][`${Pakke}.SamordningGraderingInnhold`];
export type AndreStatligeYtelserInnhold = components['schemas'][`${Pakke}.AndreStatligeYtelserInnhold`];
export type SykestipendInnhold = components['schemas'][`${Pakke}.SykestipendInnhold`];
export type BarnepensjonInnhold = components['schemas'][`${Pakke}.BarnepensjonInnhold`];
export type SamordningUføreInnhold = components['schemas'][`${Pakke}.SamordningUføreInnhold`];
export type SamordningArbeidsgiverInnhold = components['schemas'][`${Pakke}.SamordningArbeidsgiverInnhold`];
export type RefusjonskravInnhold = components['schemas'][`${Pakke}.RefusjonskravInnhold`];
export type Aktivitetsplikt11_7Innhold = components['schemas'][`${Pakke}.Aktivitetsplikt11_7Innhold`];
export type Aktivitetsplikt11_9Innhold = components['schemas'][`${Pakke}.Aktivitetsplikt11_9Innhold`];
export type FormkravInnhold = components['schemas'][`${Pakke}.FormkravInnhold`];
export type KlagevurderingKontorInnhold = components['schemas'][`${Pakke}.KlagevurderingKontorInnhold`];
export type KlagevurderingNayInnhold = components['schemas'][`${Pakke}.KlagevurderingNayInnhold`];
