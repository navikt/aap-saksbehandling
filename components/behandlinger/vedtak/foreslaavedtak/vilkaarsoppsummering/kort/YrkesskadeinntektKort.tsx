'use client';

import { YrkesskadeinntektVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const YrkesskadeinntektKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'YrkesskadeinntektInnhold' ? <YrkesskadeinntektVisning innhold={innhold} /> : null
    }
  />
);
