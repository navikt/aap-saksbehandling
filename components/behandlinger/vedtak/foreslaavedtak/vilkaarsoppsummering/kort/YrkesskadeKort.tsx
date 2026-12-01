'use client';

import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { YrkesskadeInnholdVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/YrkesskadeInnholdVisning';

export const YrkesskadeKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'YrkesskadeInnhold' ? <YrkesskadeInnholdVisning innhold={innhold} /> : null
    }
  />
);
