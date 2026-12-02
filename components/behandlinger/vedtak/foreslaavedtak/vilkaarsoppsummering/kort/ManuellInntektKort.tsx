'use client';

import { ManuellInntektVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const ManuellInntektKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'ManuellInntektInnhold' ? <ManuellInntektVisning innhold={innhold} /> : null
    }
  />
);
