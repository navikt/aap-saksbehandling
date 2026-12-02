'use client';

import { InntektsbortfallVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const InntektsbortfallKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'InntektsbortfallInnhold' ? <InntektsbortfallVisning innhold={innhold} /> : null
    }
  />
);
