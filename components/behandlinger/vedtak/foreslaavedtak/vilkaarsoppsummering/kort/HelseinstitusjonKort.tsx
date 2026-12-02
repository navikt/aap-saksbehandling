'use client';

import { HelseinstitusjonVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/EnkleInnholdVisninger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const HelseinstitusjonKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom, status }) =>
      innhold.type === 'HelseinstitusjonInnhold' ? (
        <HelseinstitusjonVisning innhold={innhold} fom={fom} erReduksjon={status === 'REDUKSJON'} />
      ) : null
    }
  />
);
