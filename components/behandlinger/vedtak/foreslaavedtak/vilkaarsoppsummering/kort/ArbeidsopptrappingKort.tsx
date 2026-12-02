'use client';

import { ArbeidsopptrappingVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const ArbeidsopptrappingKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'ArbeidsopptrappingInnhold' ? <ArbeidsopptrappingVisning innhold={innhold} fom={fom} /> : null
    }
  />
);
