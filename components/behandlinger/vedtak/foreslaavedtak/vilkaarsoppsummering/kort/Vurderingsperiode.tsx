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
  kort: AvklaringsbehovVurdering;
  periode: PeriodeVurdering;
  children: ReactNode;
}

export const Vurderingsperiode = ({ kort, periode, children }: Props) => {
  const innhold = (
    <VStack gap="space-8" paddingBlock="space-0 space-16">
      {children}
    </VStack>
  );

  if (!periode.fom) {
    return (
      <VStack gap="space-8">
        <VurderingStatusTag status={mapStatus(periode.status)} />
        {innhold}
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
      customTag={periode.vurdertIDenneBehandlingen ? <Tag size="xsmall">Ny</Tag> : undefined}
    >
      {innhold}
    </PeriodeKort>
  );
};
