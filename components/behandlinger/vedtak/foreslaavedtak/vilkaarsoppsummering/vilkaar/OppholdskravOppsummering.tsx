'use client';

import { OppholdskravTidligereVurdering } from 'components/behandlinger/oppholdskrav/OppholdskravTidligereVurdering';
import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const OppholdskravOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'OppholdskravInnhold' ? (
        <OppholdskravTidligereVurdering
          fraDato={periode.fom ?? ''}
          begrunnelse={periode.innhold.begrunnelse}
          land={periode.innhold.land}
          oppfyller={periode.innhold.oppfylt}
        />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'OppholdskravInnhold' ? (
              <OppholdskravTidligereVurdering
                fraDato={tidligere.fom ?? ''}
                begrunnelse={tidligere.innhold.begrunnelse}
                land={tidligere.innhold.land}
                oppfyller={tidligere.innhold.oppfylt}
              />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
