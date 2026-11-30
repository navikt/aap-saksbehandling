'use client';

import { HGrid } from '@navikt/ds-react';
import { ReactNode, useState } from 'react';
import styles from './SplitVindu.module.css';
import { JournalpostDokumentvisning } from 'components/postmottak/dokumentvisning/JournalpostDokumentvisning';
import { Dokumentvisning } from 'components/postmottak/dokumentvisning/Dokumentvisning';
import { Dokument } from 'lib/types/postmottakTypes';

interface Props {
  children: ReactNode;
  behandlingsreferanse: string;
  journalpostId: number;
  dokumenter: Dokument[];
  visAlleJournalposter?: boolean;
}
export const SplitVindu = ({
  children,
  behandlingsreferanse,
  journalpostId,
  dokumenter,
  visAlleJournalposter = false,
}: Props) => {
  const [erUtvidet, settErUtvidet] = useState<boolean>(false);

  return (
    <HGrid columns={erUtvidet ? '1fr 2fr' : '1fr 1fr'} gap={'space-16'} className={styles.splitVindu}>
      {children}
      {visAlleJournalposter ? (
        <JournalpostDokumentvisning
          key={behandlingsreferanse}
          behandlingsreferanse={behandlingsreferanse}
          erUtvidet={erUtvidet}
          settErUtvidetAction={settErUtvidet}
          journalpostId={journalpostId}
          dokumenter={dokumenter}
        />
      ) : (
        <Dokumentvisning
          journalpostId={journalpostId}
          dokumenter={dokumenter}
          isExpanded={erUtvidet}
          setIsExpandedAction={settErUtvidet}
        />
      )}
    </HGrid>
  );
};
