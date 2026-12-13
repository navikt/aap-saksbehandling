'use client';

import { ExpansionCard, VStack } from '@navikt/ds-react';
import { VurdertAvAnsattDetail } from 'components/vurdertav/VurdertAvAnsattDetail';
import type { ReactNode } from 'react';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { mapBehovskodeTilBehovstype } from 'lib/utils/form';

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
  nummer: number;
  children: ReactNode;
}

export const VilkårsoppsummeringKort = ({ avklaringsbehovVurdering, nummer, children: innhold }: Props) => {
  const tittel = mapBehovskodeTilBehovstype(avklaringsbehovVurdering.avklaringsbehovKode);
  const ariaLabel = `${tittel}, kort ${nummer}`;

  /** Kvalitetssikrer og beslutter gjelder hele kortet, så de vises én gang nederst. */
  const children = (
    <VStack gap="space-8">
      {innhold}
      <VStack align="end">
        <VurdertAvAnsattDetail
          vurdertAv={avklaringsbehovVurdering.kvalitetssikretAv ?? undefined}
          variant="KVALITETSSIKRER"
        />
        <VurdertAvAnsattDetail vurdertAv={avklaringsbehovVurdering.besluttetAv ?? undefined} variant="BESLUTTER" />
      </VStack>
    </VStack>
  );

  return (
    <ExpansionCard aria-label={ariaLabel} size="small" defaultOpen={false}>
      <ExpansionCard.Header>
        <ExpansionCard.Title size="small">{tittel}</ExpansionCard.Title>
      </ExpansionCard.Header>
      <ExpansionCard.Content>{children}</ExpansionCard.Content>
    </ExpansionCard>
  );
};
