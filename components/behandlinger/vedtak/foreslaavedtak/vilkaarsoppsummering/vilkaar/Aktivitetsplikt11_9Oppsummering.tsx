'use client';

import { VStack } from '@navikt/ds-react';
import { formaterBrudd, formaterGrunn } from 'components/behandlinger/aktivitetsplikt/11-9/Vurder11_9/utils';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { Aktivitetsplikt11_9Innhold, AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

const Aktivitetsplikt11_9Detaljer = ({ innhold }: { innhold: Aktivitetsplikt11_9Innhold }) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Type brudd" svar={formaterBrudd(innhold.brudd)} />
    <SpørsmålOgSvar spørsmål="Dato for bruddet" svar={formaterDatoForFrontend(innhold.dato)} />
    <SpørsmålOgSvar spørsmål="Grunn" svar={formaterGrunn(innhold.grunn)} />
    <SpørsmålOgSvar spørsmål="Begrunnelse" svar={innhold.begrunnelse} />
  </VStack>
);

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const Aktivitetsplikt11_9Oppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'Aktivitetsplikt11_9Innhold' ? (
        <Aktivitetsplikt11_9Detaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
