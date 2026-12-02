'use client';

import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { FritakMeldepliktInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

interface Props {
  innhold: FritakMeldepliktInnhold;
  fom?: string | null;
}

export const FritakMeldepliktVisning = ({ innhold, fom }: Props) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra?" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Skal brukeren få fritak fra meldeplikt?"
      svar={getJaNeiEllerIkkeBesvart(innhold.harFritak)}
    />
  </VStack>
);
