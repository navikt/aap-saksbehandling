'use client';

import { LovvalgOgMedlemskapTidligereVurdering } from 'components/behandlinger/lovvalg/lovvalgogmedlemskapperiodisert/LovvalgOgMedlemskapTidligereVurdering';
import { tilLovvalgvurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

/** Lovvalg og medlemskap. Brukes også ved manuell overstyring. */
export const LovvalgKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom, tom }) =>
      innhold.type === 'LovvalgMedlemskapInnhold' ? (
        <LovvalgOgMedlemskapTidligereVurdering vurdering={tilLovvalgvurdering(innhold, { fom, tom })} />
      ) : null
    }
  />
);
