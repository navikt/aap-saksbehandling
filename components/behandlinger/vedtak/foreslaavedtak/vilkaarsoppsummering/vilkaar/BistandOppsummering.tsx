'use client';

import { BistandsbehovTidligereVurdering } from 'components/behandlinger/sykdom/bistandsbehov/BistandsbehovTidligereVurdering';
import { tilBistandvurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const BistandOppsummering = ({ kort }: Props) => (
  <PerioderMedTidligereVurderinger
    kort={kort}
    perioder={kort.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'BistandInnhold' ? (
        <BistandsbehovTidligereVurdering vurdering={tilBistandvurdering(innhold, meta)} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
