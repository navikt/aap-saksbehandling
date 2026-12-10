'use client';

import { OvergangUforeTidligereVurdering } from 'components/behandlinger/sykdom/overgangufore/OvergangUforeTidligereVurdering';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const OvergangUforeOppsummering = ({ kort }: Props) => (
  <PerioderMedTidligereVurderinger
    kort={kort}
    perioder={kort.vurderinger}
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
