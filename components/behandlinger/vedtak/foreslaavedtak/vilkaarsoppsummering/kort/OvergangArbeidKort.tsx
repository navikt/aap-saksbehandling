'use client';

import { OvergangArbeidTidligereVurdering } from 'components/behandlinger/sykdom/overgangarbeid/OvergangArbeidTidligereVurderinger';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const OvergangArbeidKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom, tom }) =>
      innhold.type === 'OvergangArbeidInnhold' ? (
        <OvergangArbeidTidligereVurdering
          fraDato={fom ?? ''}
          tilDato={tom}
          begrunnelse={innhold.begrunnelse}
          oppfyller={innhold.brukerRettPåAAP}
        />
      ) : null
    }
  />
);
