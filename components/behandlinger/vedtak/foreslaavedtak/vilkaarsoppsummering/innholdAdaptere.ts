import type {
  Avslag11_27Vurdering,
  BistandVurderingResponse,
  PeriodisertManuellVurderingForLovvalgMedlemskapResponse,
  StudentVurderingResponse,
  Sykdomvurdering,
} from 'lib/types/types';
import type {
  Avslag11_27Innhold,
  BistandInnhold,
  LovvalgMedlemskapInnhold,
  StudentInnhold,
  SykdomInnhold,
} from 'lib/types/vilkaarsoppsummering';

/**
 * Tilpasser innholdet fra oppsummeringen til props som de eksisterende visningene forventer. Backend sender null for
 * spørsmål som ikke er besvart, mens visningene sjekker undefined. Periodens datoer fylles inn fordi visningene viser
 * fra-dato.
 */
export interface Periode {
  fom?: string | null;
  tom?: string | null;
}

export function tilSykdomvurdering(innhold: SykdomInnhold, { fom, tom }: Periode): Sykdomvurdering {
  return {
    begrunnelse: innhold.begrunnelse,
    harSkadeSykdomEllerLyte: innhold.harSkadeSykdomEllerLyte,
    harNedsattArbeidsevne: innhold.harNedsattArbeidsevne ?? undefined,
    erSkadeSykdomEllerLyteVesentligdel: innhold.erSkadeSykdomEllerLyteVesentligdel ?? undefined,
    erNedsettelseIArbeidsevneMerEnnHalvparten: innhold.erNedsettelseIArbeidsevneMerEnnHalvparten ?? undefined,
    erNedsettelseIArbeidsevneMerEnnYrkesskadeGrense:
      innhold.erNedsettelseIArbeidsevneMerEnnYrkesskadeGrense ?? undefined,
    yrkesskadeBegrunnelse: innhold.yrkesskadeBegrunnelse ?? undefined,
    kodeverk: innhold.kodeverk ?? undefined,
    hoveddiagnose: innhold.hoveddiagnose ?? undefined,
    bidiagnoser: innhold.bidiagnoser,
    fom: fom ?? '',
    tom: tom ?? undefined,
    vurderingerMeta: {},
  };
}

export function tilBistandvurdering(innhold: BistandInnhold, { fom, tom }: Periode): BistandVurderingResponse {
  return {
    begrunnelse: innhold.begrunnelse,
    erBehovForAktivBehandling: innhold.erBehovForAktivBehandling,
    erBehovForArbeidsrettetTiltak: innhold.erBehovForArbeidsrettetTiltak,
    erBehovForAnnenOppfølging: innhold.erBehovForAnnenOppfølging ?? undefined,
    overgangBegrunnelse: innhold.overgangBegrunnelse ?? undefined,
    skalVurdereAapIOvergangTilArbeid: innhold.skalVurdereAapIOvergangTilArbeid ?? undefined,
    fom: fom ?? '',
    tom: tom ?? undefined,
    vurderingerMeta: {},
  };
}

export function tilLovvalgvurdering(
  innhold: LovvalgMedlemskapInnhold,
  { fom, tom }: Periode
): PeriodisertManuellVurderingForLovvalgMedlemskapResponse {
  return {
    fom: fom ?? '',
    tom: tom ?? undefined,
    overstyrt: false,
    lovvalg: { begrunnelse: innhold.lovvalgBegrunnelse, lovvalgsEØSLandEllerLandMedAvtale: innhold.lovvalgsland },
    medlemskap:
      innhold.varMedlemIFolketrygd != null
        ? { begrunnelse: innhold.medlemskapBegrunnelse ?? '', varMedlemIFolketrygd: innhold.varMedlemIFolketrygd }
        : undefined,
    vurderingerMeta: {},
  };
}

export function tilStudentvurdering(innhold: StudentInnhold, { fom, tom }: Periode): StudentVurderingResponse {
  return {
    begrunnelse: innhold.begrunnelse,
    harAvbruttStudie: innhold.harAvbruttStudie,
    godkjentStudieAvLånekassen: innhold.godkjentStudieAvLånekassen ?? undefined,
    avbruttPgaSykdomEllerSkade: innhold.avbruttPgaSykdomEllerSkade ?? undefined,
    harBehovForBehandling: innhold.harBehovForBehandling ?? undefined,
    avbruttStudieDato: innhold.avbruttStudieDato ?? undefined,
    avbruddMerEnn6Måneder: innhold.avbruddMerEnn6Måneder ?? undefined,
    kodeverk: innhold.kodeverk ?? undefined,
    hoveddiagnose: innhold.hoveddiagnose ?? undefined,
    bidiagnoser: innhold.bidiagnoser,
    fom: fom ?? '',
    tom: tom ?? undefined,
    vurderingerMeta: {},
  };
}

export function tilAvslag11_27vurdering(innhold: Avslag11_27Innhold): Avslag11_27Vurdering {
  return {
    referanse: '',
    begrunnelse: innhold.begrunnelse,
    harAnnenFullYtelse: innhold.harAnnenFullYtelse,
    brukersYtelse: innhold.brukersYtelse ?? undefined,
    brukersYtelseTom: innhold.brukersYtelseTom ?? undefined,
    harSykepengegrunnlagOver2G: innhold.harSykepengegrunnlagOver2G ?? undefined,
    harArbeidsgiverSykepengerUtbetaling: innhold.harArbeidsgiverSykepengerUtbetaling ?? undefined,
    skalAvslås1127: innhold.skalAvslås1127 ?? undefined,
  };
}
