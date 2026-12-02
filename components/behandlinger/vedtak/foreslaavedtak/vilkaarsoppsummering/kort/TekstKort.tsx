'use client';

import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

/** Kort uten egne spørsmål. Viser begrunnelsen som tekst. */
export const TekstKort = (props: KortProps) => <KortRamme {...props} />;
