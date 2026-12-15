'use client';

import { HGrid } from '@navikt/ds-react';
import { ReactNode, useState } from 'react';

import styles from './SplitVindu.module.css';

interface Props {
  children: ReactNode;
  dokumentvisning: (visning: { erUtvidet: boolean; settErUtvidet: (v: boolean) => void }) => ReactNode;
}

export const SplitVindu = ({ children, dokumentvisning }: Props) => {
  const [erUtvidet, settErUtvidet] = useState<boolean>(false);

  return (
    <HGrid columns={erUtvidet ? '1fr 2fr' : '1fr 1fr'} gap={'space-16'} className={styles.splitVindu}>
      {children}
      {dokumentvisning({ erUtvidet, settErUtvidet })}
    </HGrid>
  );
};
