'use client';

import { OppholdskravTidligereVurdering } from 'components/behandlinger/oppholdskrav/OppholdskravTidligereVurdering';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const OppholdskravKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'OppholdskravInnhold' ? (
        <OppholdskravTidligereVurdering
          fraDato={fom ?? ''}
          begrunnelse={innhold.begrunnelse}
          land={innhold.land}
          oppfyller={innhold.oppfylt}
        />
      ) : null
    }
  />
);
