'use client';

import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { HelseinstitusjonInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';

interface Props {
  innhold: HelseinstitusjonInnhold;
  fom?: string | null;
  erReduksjon: boolean;
}

export const HelseinstitusjonVisning = ({ innhold, fom, erReduksjon }: Props) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar spørsmål="Får brukeren fri kost og losji?" svar={getJaEllerNei(innhold.faarFriKostOgLosji)} />
    {innhold.forsoergerEktefelle != null && (
      <SpørsmålOgSvar
        spørsmål="Forsørger brukeren ektefelle eller tilsvarende?"
        svar={getJaEllerNei(innhold.forsoergerEktefelle)}
      />
    )}
    {innhold.harFasteUtgifter != null && (
      <SpørsmålOgSvar
        spørsmål="Har bruker faste utgifter som er nødvendig for å beholde bolig eller eiendeler?"
        svar={getJaEllerNei(innhold.harFasteUtgifter)}
      />
    )}
    {erReduksjon && fom && (
      <SpørsmålOgSvar spørsmål="Oppgi dato for reduksjon av AAP" svar={formaterDatoForFrontend(fom)} />
    )}
  </VStack>
);
