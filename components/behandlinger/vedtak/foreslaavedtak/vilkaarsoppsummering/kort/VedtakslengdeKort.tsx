'use client';

import { VedtakslengdeVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const VedtakslengdeKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'VedtakslengdeInnhold' ? <VedtakslengdeVisning innhold={innhold} /> : null
    }
  />
);
