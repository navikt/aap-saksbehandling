'use client';

import { BodyShort, Detail, HStack, ReadMore, Tag, VStack } from '@navikt/ds-react';
import { Avslag11_27Krav } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Avslag11_27Krav';
import { PeriodeKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PeriodeKort';
import { Vilkårsinnhold } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkaarsinnhold';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import { VurderingStatusTag, VurderingStatus } from 'components/periodisering/VurderingStatusTag';
import { VurdertAvAnsattDetail } from 'components/vurdertav/VurdertAvAnsattDetail';
import { parseISO } from 'date-fns';
import type { ForeløpigBehandlingsutfall, SamordningGraderingGrunnlag, VurdertAvAnsatt } from 'lib/types/types';
import type {
  VilkårsoppsummeringKort,
  VilkårsoppsummeringPeriode,
  VilkårsoppsummeringStatus,
} from 'lib/types/vilkaarsoppsummering';
import { formatDatoMedMånedsnavn, formaterDatoForFrontend } from 'lib/utils/date';

interface Props {
  kort: VilkårsoppsummeringKort;
  periode: VilkårsoppsummeringPeriode;
  foreløpigBehandlingsutfall?: ForeløpigBehandlingsutfall;
  samordningGrunnlag?: SamordningGraderingGrunnlag;
}

const vurderingStatusMap: Record<VilkårsoppsummeringStatus, VurderingStatus> = {
  OPPFYLT: VurderingStatus.Oppfylt,
  OPPFYLT_VED_ARSAKSSAMMENHENG: VurderingStatus.OppfyltVedÅrsakssammenheng,
  IKKE_OPPFYLT: VurderingStatus.IkkeOppfylt,
  OVERSKREVET: VurderingStatus.Overskrevet,
  REDUKSJON: VurderingStatus.Reduksjon,
  IKKE_REDUKSJON: VurderingStatus.IkkeReduksjon,
  STANS: VurderingStatus.Stans,
  IKKE_STANS: VurderingStatus.IkkeStans,
  HISTORISK_UTEN_REDUKSJONSBEREGNING: VurderingStatus.HistoriskUtenReduksjonsberegning,
  VEDTAKSPERIODE_AUTOMATISK: VurderingStatus.VedtaksperiodeAutomatisk,
  VEDTAKSPERIODE_MANUELL: VurderingStatus.VedtaksperiodeManuell,
};

function mapStatus(status?: VilkårsoppsummeringStatus | null): VurderingStatus | null {
  return status ? (vurderingStatusMap[status] ?? null) : null;
}

function formatPeriode(fom?: string | null, tom?: string | null): string {
  const fraDato = fom ? formatDatoMedMånedsnavn(fom) : '';
  const tilDato = tom ? formatDatoMedMånedsnavn(tom) : '';

  return fraDato && tilDato ? `${fraDato} – ${tilDato}` : fraDato || tilDato;
}

function utledVurdertAvTekst(vurdertAv: VurdertAvAnsatt): string {
  const dato = formaterDatoForFrontend(vurdertAv.dato);

  if (vurdertAv.kilde === 'AUTOMATISK') {
    return `Vurdert automatisk, ${dato}`;
  }
  if (vurdertAv.kilde === 'MIGRERT_FRA_ARENA') {
    return `Migrert fra Arena, ${dato}`;
  }

  const navnEnhetOgDato = [vurdertAv.ansattnavn || vurdertAv.ident, vurdertAv.enhetsnavn, dato]
    .filter(Boolean)
    .join(', ');
  return `Vurdert av ${navnEnhetOgDato}`;
}

const VurderingDetaljer = ({ kort, periode, foreløpigBehandlingsutfall, samordningGrunnlag }: Props) => (
  <VStack gap="space-8" paddingBlock="space-0 space-16">
    <Vilkårsinnhold
      avklaringsbehovKode={kort.avklaringsbehovKode}
      periode={periode}
      foreløpigBehandlingsutfall={foreløpigBehandlingsutfall}
      samordningGrunnlag={samordningGrunnlag}
    />
    {periode.tidligereVurderinger.length > 0 && (
      <ReadMore header="Tidligere vurderinger" size="small" defaultOpen={false}>
        <VStack gap="space-8">
          {periode.tidligereVurderinger.map((vurdering, index) => (
            <VStack key={`${vurdering.fom}-${vurdering.tom}-${index}`} gap="space-8" className={styles.periode}>
              <HStack gap="space-8" align="center">
                <BodyShort>{formatPeriode(vurdering.fom, vurdering.tom)}</BodyShort>
                <VurderingStatusTag status={mapStatus(vurdering.status)} />
              </HStack>
              <VStack gap="space-8">
                <Vilkårsinnhold
                  avklaringsbehovKode={kort.avklaringsbehovKode}
                  periode={vurdering}
                  foreløpigBehandlingsutfall={foreløpigBehandlingsutfall}
                  samordningGrunnlag={samordningGrunnlag}
                />
                {vurdering.vurdertAv && <Detail>{utledVurdertAvTekst(vurdering.vurdertAv)}</Detail>}
              </VStack>
            </VStack>
          ))}
        </VStack>
      </ReadMore>
    )}
  </VStack>
);

const Periodevisning = (props: Props) => {
  const { kort, periode } = props;

  if (!periode.fom) {
    return (
      <VStack gap="space-8">
        <VurderingStatusTag status={mapStatus(periode.status)} />
        <VurderingDetaljer {...props} />
        <VStack align="end">
          <VurdertAvAnsattDetail vurdertAv={periode.vurdertAv ?? undefined} variant="VURDERING" />
          <VurdertAvAnsattDetail vurdertAv={kort.kvalitetssikretAv ?? undefined} variant="KVALITETSSIKRER" />
          <VurdertAvAnsattDetail vurdertAv={kort.besluttetAv ?? undefined} variant="BESLUTTER" />
        </VStack>
      </VStack>
    );
  }

  return (
    <PeriodeKort
      fom={parseISO(periode.fom)}
      tom={periode.tom ? parseISO(periode.tom) : null}
      vurderingStatus={mapStatus(periode.status) ?? undefined}
      vurderingerMeta={{
        vurdertAv: periode.vurdertAv ?? undefined,
        kvalitetssikretAv: kort.kvalitetssikretAv ?? undefined,
        besluttetAv: kort.besluttetAv ?? undefined,
      }}
      customTag={periode.erNy ? <Tag size="xsmall">Ny</Tag> : undefined}
    >
      <VurderingDetaljer {...props} />
    </PeriodeKort>
  );
};

export const Vurderingsperiode = (props: Props) => {
  const { periode } = props;
  const { innhold } = periode;

  if (innhold.type === 'Avslag11_27Innhold' && innhold.krav) {
    return (
      <Avslag11_27Krav krav={innhold.krav}>
        <Periodevisning {...props} />
      </Avslag11_27Krav>
    );
  }

  return <Periodevisning {...props} />;
};
