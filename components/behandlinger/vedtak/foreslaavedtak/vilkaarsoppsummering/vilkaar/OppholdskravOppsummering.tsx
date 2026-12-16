'use client';

import { OppholdskravTidligereVurdering } from 'components/behandlinger/oppholdskrav/OppholdskravTidligereVurdering';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const OppholdskravOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'OppholdskravInnhold' ? (
        <OppholdskravTidligereVurdering
          fraDato={meta.fom ?? ''}
          begrunnelse={innhold.begrunnelse}
          land={innhold.land}
          oppfyller={innhold.oppfylt}
        />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
