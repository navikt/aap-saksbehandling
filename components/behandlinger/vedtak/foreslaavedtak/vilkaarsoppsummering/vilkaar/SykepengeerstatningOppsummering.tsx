'use client';

import { OppholdskravSykepengererstatninbgTidligereVurdering } from 'components/behandlinger/sykdom/vurdersykepengeerstatning/SykepengererstatningTidligereVurdering';
import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { VilkårsoppsummeringKort } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: VilkårsoppsummeringKort;
}

export const SykepengeerstatningOppsummering = ({ kort }: Props) =>
  kort.perioder.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'SykepengeerstatningInnhold' ? (
        <OppholdskravSykepengererstatninbgTidligereVurdering
          fraDato={periode.fom ?? ''}
          begrunnelse={periode.innhold.begrunnelse}
          grunn={periode.innhold.grunn}
          oppfyller={periode.innhold.harRettPå}
        />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'SykepengeerstatningInnhold' ? (
              <OppholdskravSykepengererstatninbgTidligereVurdering
                fraDato={tidligere.fom ?? ''}
                begrunnelse={tidligere.innhold.begrunnelse}
                grunn={tidligere.innhold.grunn}
                oppfyller={tidligere.innhold.harRettPå}
              />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
