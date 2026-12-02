'use client';

import { ArbeidsevneVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const ArbeidsevneKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'ArbeidsevneInnhold' ? <ArbeidsevneVisning innhold={innhold} fom={fom} /> : null
    }
  />
);
