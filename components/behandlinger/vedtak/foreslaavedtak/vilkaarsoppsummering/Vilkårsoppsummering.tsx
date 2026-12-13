'use client';

import { Heading, VStack } from '@navikt/ds-react';
import { Vilkårsinnhold } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkaarsinnhold';
import { VilkårsoppsummeringKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/VilkaarsoppsummeringKort';
import type { Vilkårsoppsummering as VilkårsoppsummeringType } from 'lib/types/vilkaarsoppsummering';

interface Props {
  vilkårsoppsummering?: VilkårsoppsummeringType;
}

export const Vilkårsoppsummering = ({ vilkårsoppsummering }: Props) => {
  if (!vilkårsoppsummering?.avklaringsbehov.length) {
    return null;
  }

  return (
    <VStack gap="space-8">
      <Heading level="2" size="medium">
        Vilkårsvurdering
      </Heading>
      <VStack gap="space-8">
        {vilkårsoppsummering.avklaringsbehov.map((avklaringsbehov, index) => (
          <VilkårsoppsummeringKort
            key={avklaringsbehov.avklaringsbehovKode}
            avklaringsbehovVurdering={avklaringsbehov}
            nummer={index + 1}
          >
            <Vilkårsinnhold avklaringsbehov={avklaringsbehov} />
          </VilkårsoppsummeringKort>
        ))}
      </VStack>
    </VStack>
  );
};
