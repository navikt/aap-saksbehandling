'use client';

import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { SoningInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';

interface Props {
  innhold: SoningInnhold;
  fom?: string | null;
}

export const SoningVisning = ({ innhold, fom }: Props) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren soner i frihet eller jobber for en arbeidsgiver utenfor anstalten, og dermed har rett til AAP under soning"
      svar={innhold.begrunnelse}
    />
    <SpørsmålOgSvar spørsmål="Skal ytelsen stoppes på grunn av soning?" svar={getJaEllerNei(innhold.skalOpphøre)} />
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
  </VStack>
);
