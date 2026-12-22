'use client';

import { Tag, VStack } from '@navikt/ds-react';
import { PeriodeKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PeriodeKort';
import { mapStatus } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/vurderingStatus';
import { VurderingStatusTag } from 'components/periodisering/VurderingStatusTag';
import { VurdertAvAnsattDetail } from 'components/vurdertav/VurdertAvAnsattDetail';
import { parseISO } from 'date-fns';
import type { ReactNode } from 'react';
import type { AvklaringsbehovVurdering, PeriodeVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  /** Ikke i bruk ennå, beholdt for fremtidig bruk. */
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
  periode: PeriodeVurdering;
  children: ReactNode;
}

/** Kvalitetssikrer og beslutter gjelder hele kortet og vises i Vilkårskort, ikke per periode. */
export const Vurderingsperiode = ({ periode, children }: Props) => {
  const innhold = (
    <VStack gap="space-8" paddingBlock="space-0 space-16">
      {children}
    </VStack>
  );

  if (!periode.fom) {
    return (
      <VStack gap="space-8">
        <VStack align="end">
          <VurderingStatusTag status={mapStatus(periode.status)} />
        </VStack>
        {innhold}
        <VStack align="end">
          <VurdertAvAnsattDetail vurdertAv={periode.vurdertAv ?? undefined} variant="VURDERING" />
        </VStack>
      </VStack>
    );
  }

  return (
    <PeriodeKort
      fom={parseISO(periode.fom)}
      tom={periode.tom ? parseISO(periode.tom) : null}
      vurderingStatus={mapStatus(periode.status) ?? undefined}
      vurderingerMeta={{ vurdertAv: periode.vurdertAv ?? undefined }}
      customTag={periode.vurdertIDenneBehandlingen ? <Tag size="xsmall">Ny</Tag> : undefined}
    >
      {innhold}
    </PeriodeKort>
  );
};
