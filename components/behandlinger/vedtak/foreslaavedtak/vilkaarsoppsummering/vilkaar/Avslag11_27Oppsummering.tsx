'use client';

import { Avslag11_27TidligereVurdering } from 'components/behandlinger/samordning/avslag11_27/avslag11_27tidligerevurdering/Avslag11_27TidligereVurdering';
import { tilAvslag11_27vurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import { Avslag11_27Krav } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Avslag11_27Krav';
import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const Avslag11_27Oppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => {
    const vurdering = (
      <Vurderingsperiode key={index} kort={kort} periode={periode}>
        {periode.innhold.type === 'Avslag11_27Innhold' ? (
          <Avslag11_27TidligereVurdering vurdering={tilAvslag11_27vurdering(periode.innhold)} />
        ) : (
          <Begrunnelse innhold={periode.innhold} />
        )}
        <TidligereVurderinger>
          {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
            <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
              {tidligere.innhold.type === 'Avslag11_27Innhold' ? (
                <Avslag11_27TidligereVurdering vurdering={tilAvslag11_27vurdering(tidligere.innhold)} />
              ) : (
                <Begrunnelse innhold={tidligere.innhold} />
              )}
            </TidligereVurdering>
          ))}
        </TidligereVurderinger>
      </Vurderingsperiode>
    );

    // Kravet vises utenfor perioden, slik at det er synlig før perioden åpnes
    return periode.innhold.type === 'Avslag11_27Innhold' && periode.innhold.krav ? (
      <Avslag11_27Krav key={index} krav={periode.innhold.krav}>
        {vurdering}
      </Avslag11_27Krav>
    ) : (
      vurdering
    );
  });
