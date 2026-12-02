'use client';

import { EtableringEgenVirksomhetVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const EtableringEgenVirksomhetKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'EtableringEgenVirksomhetInnhold' ? (
        <EtableringEgenVirksomhetVisning innhold={innhold} fom={fom} />
      ) : null
    }
  />
);
