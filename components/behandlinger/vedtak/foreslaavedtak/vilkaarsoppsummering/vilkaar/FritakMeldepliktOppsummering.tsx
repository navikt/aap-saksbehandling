'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { FritakMeldepliktInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

interface DetaljerProps {
  innhold: FritakMeldepliktInnhold;
  fom?: string | null;
}

const FritakMeldepliktDetaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra?" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Skal brukeren få fritak fra meldeplikt?"
      svar={getJaNeiEllerIkkeBesvart(innhold.harFritak)}
    />
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const FritakMeldepliktOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'FritakMeldepliktInnhold' ? (
        <FritakMeldepliktDetaljer innhold={periode.innhold} fom={periode.fom} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'FritakMeldepliktInnhold' ? (
              <FritakMeldepliktDetaljer innhold={tidligere.innhold} fom={tidligere.fom} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
