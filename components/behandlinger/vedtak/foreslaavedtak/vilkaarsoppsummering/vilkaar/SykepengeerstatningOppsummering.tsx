'use client';

import { OppholdskravSykepengererstatninbgTidligereVurdering } from 'components/behandlinger/sykdom/vurdersykepengeerstatning/SykepengererstatningTidligereVurdering';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const SykepengeerstatningOppsummering = ({ kort }: Props) => (
  <PerioderMedTidligereVurderinger
    kort={kort}
    perioder={kort.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'SykepengeerstatningInnhold' ? (
        <OppholdskravSykepengererstatninbgTidligereVurdering
          fraDato={meta.fom ?? ''}
          begrunnelse={innhold.begrunnelse}
          grunn={innhold.grunn}
          oppfyller={innhold.harRettPå}
        />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
