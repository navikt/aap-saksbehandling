'use client';

import { Fragment, type ReactNode } from 'react';
import { BodyLong, BodyShort, Detail, ExpansionCard, HStack, ReadMore, Tag, VStack } from '@navikt/ds-react';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import { VurderingStatusTag, VurderingStatus } from 'components/periodisering/VurderingStatusTag';
import type {
  VilkårsoppsummeringKort as VilkårsoppsummeringKortType,
  VilkårsoppsummeringPeriode,
  VilkårsoppsummeringStatus,
} from 'lib/types/vilkaarsoppsummering';
import type { ForeløpigBehandlingsutfall, SamordningGraderingGrunnlag, VurdertAvAnsatt } from 'lib/types/types';
import { formatDatoMedMånedsnavn, formaterDatoForFrontend } from 'lib/utils/date';
import { mapBehovskodeTilBehovstype } from 'lib/utils/form';
import { parseISO } from 'date-fns';
import { VurdertAvAnsattDetail } from 'components/vurdertav/VurdertAvAnsattDetail';
import { TidligereVurderingExpandableCard } from 'components/periodisering/tidligerevurderingexpandablecard/TidligereVurderingExpandableCard';

export interface KortProps {
  kort: VilkårsoppsummeringKortType;
  id: string;
  nummer: number;
  /** Brukes bare av kortet for individuell begrunnelse. */
  foreløpigBehandlingsutfall?: ForeløpigBehandlingsutfall;
  /** Brukes bare av kortet for samordning gradering. */
  samordningGrunnlag?: SamordningGraderingGrunnlag;
}

/** Gir innholdet for én periode, eller null når innholdstypen ikke hører til kortet. Da vises begrunnelsen som tekst. */
export type VisInnhold = (periode: VilkårsoppsummeringPeriode) => ReactNode;

/** Pakker inn visningen av én periode, for kort som viser mer enn selve vurderingen (for eksempel kravet). */
export type Omslag = (periode: VilkårsoppsummeringPeriode, visning: ReactNode) => ReactNode;

interface Props extends KortProps {
  visInnhold?: VisInnhold;
  omslag?: Omslag;
  /** Overstyrer tittelen som ellers utledes fra avklaringsbehovskoden. */
  tittel?: string;
}

function TekstVisning({ periode }: { periode: VilkårsoppsummeringPeriode }) {
  const begrunnelse = 'begrunnelse' in periode.innhold ? periode.innhold.begrunnelse : null;
  return begrunnelse ? <BodyLong className={styles.begrunnelse}>{begrunnelse}</BodyLong> : null;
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
  if (!status) {
    return null;
  }

  return vurderingStatusMap[status] ?? null;
}

function formatPeriode(fom?: string | null, tom?: string | null): string {
  const fraDato = fom ? formatDatoMedMånedsnavn(fom) : '';
  const tilDato = tom ? formatDatoMedMånedsnavn(tom) : '';

  if (fraDato && tilDato) {
    return `${fraDato} – ${tilDato}`;
  }

  return fraDato || tilDato;
}

/** Bygger «Vurdert av <navn>, <enhet>, dd.mm.åååå». Navn faller tilbake til ident, enhet utelates hvis den mangler. */
function utledVurdertAvTekst(vurdertAv: VurdertAvAnsatt): string {
  const dato = formaterDatoForFrontend(vurdertAv.dato);

  if (vurdertAv.kilde === 'AUTOMATISK') {
    return `Vurdert automatisk, ${dato}`;
  }
  if (vurdertAv.kilde === 'MIGRERT_FRA_ARENA') {
    return `Migrert fra Arena, ${dato}`;
  }

  return `Vurdert av ${utledNavnEnhetOgDato(vurdertAv)}`;
}

function utledNavnEnhetOgDato(vurdertAv: VurdertAvAnsatt): string {
  const dato = formaterDatoForFrontend(vurdertAv.dato);
  return [vurdertAv.ansattnavn || vurdertAv.ident, vurdertAv.enhetsnavn, dato].filter(Boolean).join(', ');
}

function VurderingDetaljer({
  periode,
  visInnhold,
  tidligere = false,
}: {
  periode: VilkårsoppsummeringPeriode;
  visInnhold?: VisInnhold;
  tidligere?: boolean;
}) {
  return (
    // Luft før «Vurdert av», som periodekortet viser rett under innholdet.
    <VStack gap="space-8" paddingBlock={tidligere ? 'space-0' : 'space-0 space-16'}>
      {visInnhold?.(periode) ?? <TekstVisning periode={periode} />}
      {/* Kortet for gjeldende perioder viser selv hvem som vurderte. Tidligere vurderinger har ikke eget kort. */}
      {tidligere && periode.vurdertAv && <Detail>{utledVurdertAvTekst(periode.vurdertAv)}</Detail>}
      {!tidligere && periode.tidligereVurderinger.length > 0 && (
        <ReadMore header="Tidligere vurderinger" size="small" defaultOpen={false}>
          <VStack gap="space-8">
            {periode.tidligereVurderinger.map((vurdering, index) => (
              <VStack key={`${vurdering.fom}-${vurdering.tom}-${index}`} gap="space-8" className={styles.periode}>
                <HStack gap="space-8" align="center">
                  <BodyShort>{formatPeriode(vurdering.fom, vurdering.tom)}</BodyShort>
                  <VurderingStatusTag status={mapStatus(vurdering.status)} />
                </HStack>
                <VurderingDetaljer
                  periode={{ ...vurdering, erNy: false, tidligereVurderinger: [] }}
                  visInnhold={visInnhold}
                  tidligere
                />
              </VStack>
            ))}
          </VStack>
        </ReadMore>
      )}
    </VStack>
  );
}

/** Hver periode vises i et lukket kort, likt som tidligere vurderinger i skjemaene. Uten fra-dato finnes det ingen periode å vise. */
function Periodevisning({
  periode,
  kort,
  visInnhold,
}: {
  periode: VilkårsoppsummeringPeriode;
  kort: VilkårsoppsummeringKortType;
  visInnhold?: VisInnhold;
}) {
  if (!periode.fom) {
    // Uten periodekort må vurdert av, kvalitetssikret av og besluttet av vises her.
    return (
      <VStack gap="space-8">
        <VurderingDetaljer periode={periode} visInnhold={visInnhold} />
        <VStack align="end">
          <VurdertAvAnsattDetail vurdertAv={periode.vurdertAv ?? undefined} variant={'VURDERING'} />
          <VurdertAvAnsattDetail vurdertAv={kort.kvalitetssikretAv ?? undefined} variant={'KVALITETSSIKRER'} />
          <VurdertAvAnsattDetail vurdertAv={kort.besluttetAv ?? undefined} variant={'BESLUTTER'} />
        </VStack>
      </VStack>
    );
  }

  return (
    <TidligereVurderingExpandableCard
      fom={parseISO(periode.fom)}
      tom={periode.tom ? parseISO(periode.tom) : null}
      førsteNyePeriodeFraDato={null}
      vurderingStatus={mapStatus(periode.status) ?? undefined}
      vurderingerMeta={{
        vurdertAv: periode.vurdertAv ?? undefined,
        kvalitetssikretAv: kort.kvalitetssikretAv ?? undefined,
        besluttetAv: kort.besluttetAv ?? undefined,
      }}
      customTag={periode.erNy ? <Tag size="xsmall">Ny</Tag> : undefined}
      skjulIkon
    >
      <VurderingDetaljer periode={periode} visInnhold={visInnhold} />
    </TidligereVurderingExpandableCard>
  );
}

/** Felles ramme for alle kort: lukket kort med tittel og én utvidbar visning per periode. */
export const KortRamme = ({ kort, id, nummer, visInnhold, omslag, tittel }: Props) => {
  const heading = tittel ?? (mapBehovskodeTilBehovstype(kort.avklaringsbehovKode) || 'Vurdering');

  return (
    <ExpansionCard aria-label={`${heading}, kort ${nummer}`} id={id} size="small" defaultOpen={false}>
      <ExpansionCard.Header>
        <ExpansionCard.Title size="small">{heading}</ExpansionCard.Title>
      </ExpansionCard.Header>
      <ExpansionCard.Content>
        <VStack gap="space-8">
          {kort.perioder.map((periode, index) => {
            const visning = <Periodevisning periode={periode} kort={kort} visInnhold={visInnhold} />;
            return (
              <Fragment key={`${periode.fom}-${periode.tom}-${index}`}>
                {omslag ? omslag(periode, visning) : visning}
              </Fragment>
            );
          })}
        </VStack>
      </ExpansionCard.Content>
    </ExpansionCard>
  );
};
