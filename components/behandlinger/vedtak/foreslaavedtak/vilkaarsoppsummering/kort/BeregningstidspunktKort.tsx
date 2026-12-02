'use client';

import { BeregningstidspunktVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const BeregningstidspunktKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'BeregningstidspunktInnhold' ? <BeregningstidspunktVisning innhold={innhold} /> : null
    }
  />
);
