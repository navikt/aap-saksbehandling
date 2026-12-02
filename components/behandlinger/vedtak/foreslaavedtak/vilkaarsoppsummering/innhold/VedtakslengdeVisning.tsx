'use client';

import { VStack } from '@navikt/ds-react';
import { årsakOversettelse } from 'components/behandlinger/vedtakslengde/årsakalternativer';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { VedtakslengdeInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

interface Props {
  innhold: VedtakslengdeInnhold;
}

export const VedtakslengdeVisning = ({ innhold }: Props) => {
  const årsaker = innhold.årsaker.filter((årsak) => årsak !== 'AUTOMATISK');
  return (
    <VStack gap="space-20">
      <SpørsmålOgSvar spørsmål="Vedtaket gjelder til og med" svar={formaterDatoForFrontend(innhold.sluttdato)} />
      {årsaker.length > 0 && (
        <SpørsmålOgSvar spørsmål="Årsak" svar={årsaker.map((årsak) => årsakOversettelse[årsak]).join(', ')} />
      )}
      {innhold.begrunnelse && <SpørsmålOgSvar spørsmål="Begrunnelse" svar={innhold.begrunnelse} />}
    </VStack>
  );
};
