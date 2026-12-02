'use client';

import { FritakMeldepliktVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const FritakMeldepliktKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'FritakMeldepliktInnhold' ? <FritakMeldepliktVisning innhold={innhold} fom={fom} /> : null
    }
  />
);
