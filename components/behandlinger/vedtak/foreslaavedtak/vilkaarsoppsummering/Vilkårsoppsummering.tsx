'use client';

import { Heading, VStack } from '@navikt/ds-react';
import { hentKortKomponent } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/kortRegister';
import type { ForeløpigBehandlingsutfall, SamordningGraderingGrunnlag } from 'lib/types/types';
import type { Vilkårsoppsummering as VilkårsoppsummeringType } from 'lib/types/vilkaarsoppsummering';

interface Props {
  vilkårsoppsummering?: VilkårsoppsummeringType;
  foreløpigBehandlingsutfall?: ForeløpigBehandlingsutfall;
  samordningGrunnlag?: SamordningGraderingGrunnlag;
}

export const Vilkårsoppsummering = ({ vilkårsoppsummering, foreløpigBehandlingsutfall, samordningGrunnlag }: Props) => {
  if (!vilkårsoppsummering?.kort.length) {
    return null;
  }

  return (
    <VStack gap="space-8">
      <Heading level="2" size="medium">
        Vilkårsvurdering
      </Heading>
      <VStack gap="space-8">
        {vilkårsoppsummering.kort.map((kort, index) => {
          const Kort = hentKortKomponent(kort.avklaringsbehovKode);
          return (
            <Kort
              key={`${kort.avklaringsbehovKode}-${index}`}
              kort={kort}
              id={`vilkaarsoppsummering-kort-${index}`}
              nummer={index + 1}
              foreløpigBehandlingsutfall={foreløpigBehandlingsutfall}
              samordningGrunnlag={samordningGrunnlag}
            />
          );
        })}
      </VStack>
    </VStack>
  );
};
