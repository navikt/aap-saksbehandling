'use client';

import { ReactNode } from 'react';
import { Dokument } from 'lib/types/postmottakTypes';
import { JournalposterContextProvider } from 'context/postmottak/JournalposterContext';

import { Dokumentvisning } from 'components/postmottak/dokumentvisning/Dokumentvisning';
import { JournalpostDokumentvisning } from 'components/postmottak/dokumentvisning/JournalpostDokumentvisning';
import { SplitVindu } from 'components/splitvindu/SplitVindu';

interface Props {
  children: ReactNode;
  behandlingsreferanse: string;
  behandlingOpprettet: string;
  journalpostId: number;
  dokumenter: Dokument[];
  visAlleJournalposter?: boolean;
}

export const PostmottakSplitVindu = ({
  children,
  behandlingsreferanse,
  behandlingOpprettet,
  journalpostId,
  dokumenter,
  visAlleJournalposter = false,
}: Props) => {
  const splitVindu = (
    <SplitVindu
      dokumentvisning={({ erUtvidet, settErUtvidet }) =>
        visAlleJournalposter ? (
          <JournalpostDokumentvisning
            key={behandlingsreferanse}
            erUtvidet={erUtvidet}
            settErUtvidetAction={settErUtvidet}
            journalpostId={journalpostId}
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

  return visAlleJournalposter ? (
    <JournalposterContextProvider
      key={behandlingsreferanse}
      behandlingsreferanse={behandlingsreferanse}
      behandlingOpprettet={behandlingOpprettet}
      journalpostId={journalpostId}
      dokumenter={dokumenter}
    >
      {splitVindu}
    </JournalposterContextProvider>
  ) : (
    splitVindu
  );
};
