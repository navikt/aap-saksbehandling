'use client';

import { BodyLong } from '@navikt/ds-react';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  innhold: AvklaringsbehovVurdering['vurderinger'][number]['innhold'];
}

/** Viser begrunnelsen som vanlig tekst. Brukes for koder uten egen visning, og som fallback for eldre vurderinger. */
export const Begrunnelse = ({ innhold }: Props) => {
  const begrunnelse = 'begrunnelse' in innhold ? innhold.begrunnelse : null;
  return begrunnelse ? <BodyLong className={styles.begrunnelse}>{begrunnelse}</BodyLong> : null;
};
