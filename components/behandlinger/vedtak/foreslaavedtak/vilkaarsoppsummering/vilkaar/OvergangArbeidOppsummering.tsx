'use client';

import { OvergangArbeidTidligereVurdering } from 'components/behandlinger/sykdom/overgangarbeid/OvergangArbeidTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const OvergangArbeidOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'OvergangArbeidInnhold' ? (
        <OvergangArbeidTidligereVurdering
          fraDato={meta.fom ?? ''}
          tilDato={meta.tom}
          begrunnelse={innhold.begrunnelse}
          oppfyller={innhold.brukerRettPåAAP}
        />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
