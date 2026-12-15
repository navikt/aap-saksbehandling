'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, VedtakslengdeInnhold } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { årsakOversettelse } from 'components/behandlinger/vedtakslengde/årsakalternativer';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterDatoForFrontend } from 'lib/utils/date';

interface DetaljerProps {
  innhold: VedtakslengdeInnhold;
}

const VedtakslengdeDetaljer = ({ innhold }: DetaljerProps) => {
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

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const VedtakslengdeOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'VedtakslengdeInnhold' ? (
        <VedtakslengdeDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
