'use client';

import { YrkesskadeInnholdVisning } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/YrkesskadeInnholdVisning';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const YrkesskadeOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'YrkesskadeInnhold' ? (
        <YrkesskadeInnholdVisning innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
