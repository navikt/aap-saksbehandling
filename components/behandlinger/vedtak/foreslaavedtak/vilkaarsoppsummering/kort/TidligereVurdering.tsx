'use client';

import { BodyShort, Detail, HStack, VStack } from '@navikt/ds-react';
import { mapStatus } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/vurderingStatus';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import { VurderingStatusTag } from 'components/periodisering/VurderingStatusTag';
import type { ReactNode } from 'react';
import type { VurdertAvAnsatt } from 'lib/types/types';
import type { VilkårsoppsummeringPeriode } from 'lib/types/vilkaarsoppsummering';
import { formatDatoMedMånedsnavn, formaterDatoForFrontend } from 'lib/utils/date';

interface Props {
  vurdering: VilkårsoppsummeringPeriode['tidligereVurderinger'][number];
  children: ReactNode;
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

/** Ramme rundt én tidligere vurdering: periode, status og hvem som vurderte. Innholdet sendes inn som children. */
export const TidligereVurdering = ({ vurdering, children }: Props) => (
  <VStack gap="space-8" className={styles.periode}>
    <HStack gap="space-8" align="center">
      <BodyShort>{formatPeriode(vurdering.fom, vurdering.tom)}</BodyShort>
      <VurderingStatusTag status={mapStatus(vurdering.status)} />
    </HStack>
    <VStack gap="space-8">
      {children}
      {vurdering.vurdertAv && <Detail>{utledVurdertAvTekst(vurdering.vurdertAv)}</Detail>}
    </VStack>
  </VStack>
);
