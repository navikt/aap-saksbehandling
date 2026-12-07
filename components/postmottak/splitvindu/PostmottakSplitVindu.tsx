'use client';

import { ReactNode } from 'react';
import { Dokument } from 'lib/types/postmottakTypes';

import { Dokumentvisning } from 'components/postmottak/dokumentvisning/Dokumentvisning';
import { JournalpostDokumentvisning } from 'components/postmottak/dokumentvisning/JournalpostDokumentvisning';
import { SplitVindu } from 'components/splitvindu/SplitVindu';

interface Props {
  children: ReactNode;
  behandlingsreferanse: string;
  journalpostId: number;
  dokumenter: Dokument[];
  visAlleJournalposter?: boolean;
}

export const PostmottakSplitVindu = ({
  children,
  behandlingsreferanse,
  journalpostId,
  dokumenter,
  visAlleJournalposter = false,
}: Props) => (
  <SplitVindu
    dokumentvisning={({ erUtvidet, settErUtvidet }) =>
      visAlleJournalposter ? (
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
      )
    }
  >
    {children}
  </SplitVindu>
);
