'use client';

import { VedtattStudentVurderinger } from 'components/behandlinger/sykdom/student/studentvurdering/VedtattStudentVurderinger';
import { tilStudentvurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const StudentOppsummering = ({ kort }: Props) => (
  <PerioderMedTidligereVurderinger
    kort={kort}
    perioder={kort.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'StudentInnhold' ? (
        <VedtattStudentVurderinger vurdering={tilStudentvurdering(innhold, meta)} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
