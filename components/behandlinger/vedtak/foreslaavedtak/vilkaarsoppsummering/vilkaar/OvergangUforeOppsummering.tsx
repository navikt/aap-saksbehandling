'use client';

import { OvergangUforeTidligereVurdering } from 'components/behandlinger/sykdom/overgangufore/OvergangUforeTidligereVurdering';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const OvergangUforeOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'OvergangUføreInnhold' ? (
        <OvergangUforeTidligereVurdering
          fraDato={meta.fom ?? ''}
          begrunnelse={innhold.begrunnelse}
          brukerHarSøktOmUføretrygd={innhold.brukerHarSøktOmUføretrygd}
          brukerHarFåttVedtakOmUføretrygd={innhold.brukerHarFåttVedtakOmUføretrygd}
          brukerRettPåAAP={innhold.brukerRettPåAAP}
        />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
