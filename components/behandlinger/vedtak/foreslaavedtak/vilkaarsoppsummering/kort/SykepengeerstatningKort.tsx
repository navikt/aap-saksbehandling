'use client';

import { OppholdskravSykepengererstatninbgTidligereVurdering } from 'components/behandlinger/sykdom/vurdersykepengeerstatning/SykepengererstatningTidligereVurdering';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const SykepengeerstatningKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'SykepengeerstatningInnhold' ? (
        <OppholdskravSykepengererstatninbgTidligereVurdering
          fraDato={fom ?? ''}
          begrunnelse={innhold.begrunnelse}
          grunn={innhold.grunn}
          oppfyller={innhold.harRettPå}
        />
      ) : null
    }
  />
);
