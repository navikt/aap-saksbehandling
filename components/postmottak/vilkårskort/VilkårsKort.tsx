'use client';

import { ExpansionCard } from '@navikt/ds-react';
import { ReactNode } from 'react';
import styles from './VilkårsKort.module.css';

interface Props {
  overskrift: string;
  tittelStørrelse?: 'small';
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  åpenSomStandard?: boolean;
  ikon?: ReactNode;
}

export const VilkårsKort = ({
  overskrift,
  tittelStørrelse,
  children,
  ikon,
  åpenSomStandard = true,
  variant = 'primary',
}: Props) => {
  const fargeClassname = variant === 'primary' ? styles.blå : styles.gul;
  return (
    <ExpansionCard className={fargeClassname} aria-label={overskrift} size={'small'} defaultOpen={åpenSomStandard}>
      <ExpansionCard.Header className={styles.header}>
        <div className={styles.title}>
          {ikon && <div>{ikon}</div>}
          <ExpansionCard.Title size={tittelStørrelse}>{overskrift}</ExpansionCard.Title>
        </div>
      </ExpansionCard.Header>
      <ExpansionCard.Content className={styles.content}>{children}</ExpansionCard.Content>
    </ExpansionCard>
  );
};
