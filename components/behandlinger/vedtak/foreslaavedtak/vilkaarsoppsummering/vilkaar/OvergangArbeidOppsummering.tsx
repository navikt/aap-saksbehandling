'use client';

import { OvergangArbeidTidligereVurdering } from 'components/behandlinger/sykdom/overgangarbeid/OvergangArbeidTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const OvergangArbeidOppsummering = ({ kort }: Props) => (
  <PerioderMedTidligereVurderinger
    kort={kort}
    perioder={kort.vurderinger}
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
