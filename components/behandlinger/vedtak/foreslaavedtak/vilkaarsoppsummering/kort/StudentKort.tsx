'use client';

import { VedtattStudentVurderinger } from 'components/behandlinger/sykdom/student/studentvurdering/VedtattStudentVurderinger';
import { tilStudentvurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';

export const StudentKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom, tom }) =>
      innhold.type === 'StudentInnhold' ? (
        <VedtattStudentVurderinger vurdering={tilStudentvurdering(innhold, { fom, tom })} />
      ) : null
    }
  />
);
