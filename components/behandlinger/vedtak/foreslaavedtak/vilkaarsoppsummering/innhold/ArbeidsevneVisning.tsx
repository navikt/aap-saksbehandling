'use client';

import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { ArbeidsevneInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { formaterTilProsent } from 'lib/utils/string';

interface Props {
  innhold: ArbeidsevneInnhold;
  fom?: string | null;
}

export const ArbeidsevneVisning = ({ innhold, fom }: Props) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Oppgi arbeidsevnen som ikke er utnyttet i prosent"
      svar={formaterTilProsent(innhold.arbeidsevne)}
    />
  </VStack>
);
