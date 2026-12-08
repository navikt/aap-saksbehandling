'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { ArbeidsevneInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { formaterTilProsent } from 'lib/utils/string';

interface DetaljerProps {
  innhold: ArbeidsevneInnhold;
  fom?: string | null;
}

const ArbeidsevneDetaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Oppgi arbeidsevnen som ikke er utnyttet i prosent"
      svar={formaterTilProsent(innhold.arbeidsevne)}
    />
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const ArbeidsevneOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'ArbeidsevneInnhold' ? (
        <ArbeidsevneDetaljer innhold={periode.innhold} fom={periode.fom} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'ArbeidsevneInnhold' ? (
              <ArbeidsevneDetaljer innhold={tidligere.innhold} fom={tidligere.fom} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
