import { VurderingStatus } from 'components/periodisering/VurderingStatusTag';
import type { VilkårsoppsummeringStatus } from 'lib/types/vilkaarsoppsummering';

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

export function mapStatus(status?: VilkårsoppsummeringStatus | null): VurderingStatus | null {
  return status ? (vurderingStatusMap[status] ?? null) : null;
}
