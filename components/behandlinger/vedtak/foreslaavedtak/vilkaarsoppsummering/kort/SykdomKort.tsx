'use client';

import { TidligereSykdomsvurdering } from 'components/behandlinger/sykdom/sykdomsvurdering/TidligereSykdomsvurdering';
import { tilSykdomvurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const SykdomKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom, tom }) =>
      innhold.type === 'SykdomInnhold' ? (
        <TidligereSykdomsvurdering vurdering={tilSykdomvurdering(innhold, { fom, tom })} />
      ) : null
    }
  />
);
