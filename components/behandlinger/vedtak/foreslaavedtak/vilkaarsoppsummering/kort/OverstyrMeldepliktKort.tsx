'use client';

import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

/** Overstyring av ikke oppfylt meldeplikt. Viser begrunnelsen som tekst. */
export const OverstyrMeldepliktKort = (props: KortProps) => <KortRamme {...props} />;
