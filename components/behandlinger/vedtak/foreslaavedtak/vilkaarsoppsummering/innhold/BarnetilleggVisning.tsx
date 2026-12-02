'use client';

import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { BarnetilleggInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';

interface Props {
  innhold: BarnetilleggInnhold;
  fom?: string | null;
}

export const BarnetilleggVisning = ({ innhold, fom }: Props) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren har rett til barnetillegg for dette barnet"
      svar={innhold.begrunnelse}
    />
    {innhold.erFosterforelder != null && (
      <SpørsmålOgSvar
        spørsmål="Har fosterhjemsordningen vart i to år eller er den av varig karakter?"
        svar={getJaEllerNei(innhold.erFosterforelder)}
      />
    )}
    {innhold.erFosterforelder !== false && (
      <SpørsmålOgSvar
        spørsmål="Skal brukeren få barnetillegg for barnet?"
        svar={getJaEllerNei(innhold.harForeldreAnsvar)}
      />
    )}
    {fom && (
      <SpørsmålOgSvar
        spørsmål={innhold.harForeldreAnsvar ? 'Barnetillegget gis fra' : 'Forsørgeransvar opphører fra'}
        svar={formaterDatoForFrontend(fom)}
      />
    )}
  </VStack>
);
