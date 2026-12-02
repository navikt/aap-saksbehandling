'use client';

import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { InntektsbortfallInnhold } from 'lib/types/vilkaarsoppsummering';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

interface Props {
  innhold: InntektsbortfallInnhold;
}

export const InntektsbortfallVisning = ({ innhold }: Props) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Har brukeren rett til uttak av hel alderspensjon etter kapittel 19 og 20?"
      svar={getJaNeiEllerIkkeBesvart(innhold.rettTilUttak)}
    />
  </VStack>
);
