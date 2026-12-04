'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { VilkårsoppsummeringKort } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: VilkårsoppsummeringKort;
}

/** Standardvisning for behovskoder uten egen innholdsvisning: begrunnelsen vises som tekst. */
export const TekstOppsummering = ({ kort }: Props) =>
  kort.perioder.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      <Begrunnelse innhold={periode.innhold} />
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            <Begrunnelse innhold={tidligere.innhold} />
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
