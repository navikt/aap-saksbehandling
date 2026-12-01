'use client';

import { BistandsbehovTidligereVurdering } from 'components/behandlinger/sykdom/bistandsbehov/BistandsbehovTidligereVurdering';
import { tilBistandvurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

/** § 11-6 Behov for bistand til å skaffe seg eller beholde arbeid. */
export const BistandKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom, tom }) =>
      innhold.type === 'BistandInnhold' ? (
        <BistandsbehovTidligereVurdering vurdering={tilBistandvurdering(innhold, { fom, tom })} />
      ) : null
    }
  />
);
