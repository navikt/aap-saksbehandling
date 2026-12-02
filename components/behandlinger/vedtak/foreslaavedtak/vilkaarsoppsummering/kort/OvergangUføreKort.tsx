'use client';

import { OvergangUforeTidligereVurdering } from 'components/behandlinger/sykdom/overgangufore/OvergangUforeTidligereVurdering';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const OvergangUføreKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'OvergangUføreInnhold' ? (
        <OvergangUforeTidligereVurdering
          fraDato={fom ?? ''}
          begrunnelse={innhold.begrunnelse}
          brukerHarSøktOmUføretrygd={innhold.brukerHarSøktOmUføretrygd}
          brukerHarFåttVedtakOmUføretrygd={innhold.brukerHarFåttVedtakOmUføretrygd}
          brukerRettPåAAP={innhold.brukerRettPåAAP}
        />
      ) : null
    }
  />
);
