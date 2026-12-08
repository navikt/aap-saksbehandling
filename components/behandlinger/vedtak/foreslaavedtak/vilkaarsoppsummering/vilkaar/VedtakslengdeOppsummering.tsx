'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { årsakOversettelse } from 'components/behandlinger/vedtakslengde/årsakalternativer';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { VedtakslengdeInnhold } from 'lib/types/vilkaarsoppsummering';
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
  kort: AvklaringsbehovVurdering;
}

export const VedtakslengdeOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'VedtakslengdeInnhold' ? (
        <VedtakslengdeDetaljer innhold={periode.innhold} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'VedtakslengdeInnhold' ? (
              <VedtakslengdeDetaljer innhold={tidligere.innhold} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
