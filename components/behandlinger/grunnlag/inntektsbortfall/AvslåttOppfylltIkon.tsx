import { CheckmarkCircleIcon, XMarkOctagonIcon } from '@navikt/aksel-icons';

import styles from './Inntektsbortfall.module.css';

export function AvslåttOppfylltIkon({ verdi }: { verdi: boolean }) {
  return verdi ? (
    <XMarkOctagonIcon className={styles.avslåttIcon} />
  ) : (
    <CheckmarkCircleIcon className={styles.oppfyltIcon} />
  );
}
