'use client';

import { ExpansionCard } from '@navikt/ds-react';
import { Kort } from 'components/kort/Kort';
import type { ReactNode } from 'react';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { mapBehovskodeTilBehovstype } from 'lib/utils/form';

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
  nummer: number;
  children: ReactNode;
}

export const VilkårsoppsummeringKort = ({ avklaringsbehovVurdering, nummer, children }: Props) => {
  const tittel = mapBehovskodeTilBehovstype(avklaringsbehovVurdering.avklaringsbehovKode);
  const ariaLabel = `${tittel}, kort ${nummer}`;

  const harPeriodiserteVurderinger = avklaringsbehovVurdering.vurderinger.some((periode) => Boolean(periode.fom));
  if (harPeriodiserteVurderinger) {
    return (
      <section aria-label={ariaLabel}>
        <Kort heading={tittel} background="default">
          {children}
        </Kort>
      </section>
    );
  }

  return (
    <ExpansionCard aria-label={ariaLabel} size="small" defaultOpen={false}>
      <ExpansionCard.Header>
        <ExpansionCard.Title size="small">{tittel}</ExpansionCard.Title>
      </ExpansionCard.Header>
      <ExpansionCard.Content>{children}</ExpansionCard.Content>
    </ExpansionCard>
  );
};
