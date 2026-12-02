'use client';

import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { ArbeidsopptrappingInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

interface Props {
  innhold: ArbeidsopptrappingInnhold;
  fom?: string | null;
}

export const ArbeidsopptrappingVisning = ({ innhold, fom }: Props) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra?" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Har brukeren en reell mulighet til å trappe opp til en 100% stilling?"
      svar={getJaNeiEllerIkkeBesvart(innhold.reellMulighetTilOpptrapping)}
    />
    <SpørsmålOgSvar
      spørsmål="Har brukeren rett til AAP i arbeidsopptrapping etter § 11-23 6. ledd?"
      svar={getJaNeiEllerIkkeBesvart(innhold.rettPaaAAPIOpptrapping)}
    />
  </VStack>
);
