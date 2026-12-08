'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { BarnetilleggInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';

interface DetaljerProps {
  innhold: BarnetilleggInnhold;
  fom?: string | null;
}

const BarnetilleggDetaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren har rett til barnetillegg for dette barnet"
      svar={innhold.begrunnelse}
    />
    {innhold.erFosterforelder != null && (
      <SpørsmålOgSvar
        spørsmål="Har fosterhjemsordningen vart i to år eller er den av varig karakter?"
        svar={getJaEllerNei(innhold.erFosterforelder)}
      />
    )}
    {innhold.erFosterforelder !== false && (
      <SpørsmålOgSvar
        spørsmål="Skal brukeren få barnetillegg for barnet?"
        svar={getJaEllerNei(innhold.harForeldreAnsvar)}
      />
    )}
    {fom && (
      <SpørsmålOgSvar
        spørsmål={innhold.harForeldreAnsvar ? 'Barnetillegget gis fra' : 'Forsørgeransvar opphører fra'}
        svar={formaterDatoForFrontend(fom)}
      />
    )}
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const BarnetilleggOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'BarnetilleggInnhold' ? (
        <BarnetilleggDetaljer innhold={periode.innhold} fom={periode.fom} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'BarnetilleggInnhold' ? (
              <BarnetilleggDetaljer innhold={tidligere.innhold} fom={tidligere.fom} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
