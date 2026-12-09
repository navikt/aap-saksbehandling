'use client';

import { createContext, ReactNode, useContext } from 'react';
import { usePostmottakJournalposter } from 'hooks/postmottak/JournalposterHook';
import { Dokument, JournalpostOversikt } from 'lib/types/postmottakTypes';

type JournalposterContextType = ReturnType<typeof usePostmottakJournalposter> & { behandlingOpprettet: string };

const JournalposterContext = createContext<JournalposterContextType | null>(null);

interface Props {
  behandlingsreferanse: string;
  behandlingOpprettet: string;
  journalpostId: number;
  dokumenter: Dokument[];
  children: ReactNode;
}

export function JournalposterContextProvider({
  behandlingsreferanse,
  behandlingOpprettet,
  journalpostId,
  dokumenter,
  children,
}: Props) {
  const journalpostliste = usePostmottakJournalposter(behandlingsreferanse);
  const journalposterEtterId = new Map<string, JournalpostOversikt>();
  const behandlingensJournalpost: JournalpostOversikt = {
    journalpostId: String(journalpostId),
    tema: 'AAP',
    dato: '',
    dokumenter: dokumenter.map((dokument) => ({ ...dokument, kanForhåndsvises: true })),
  };
  journalposterEtterId.set(behandlingensJournalpost.journalpostId, behandlingensJournalpost);
  journalpostliste.journalposter.forEach((journalpost) =>
    journalposterEtterId.set(journalpost.journalpostId, journalpost)
  );

  return (
    <JournalposterContext.Provider
      value={{ ...journalpostliste, behandlingOpprettet, journalposter: [...journalposterEtterId.values()] }}
    >
      {children}
    </JournalposterContext.Provider>
  );
}

export function useJournalposter() {
  const context = useContext(JournalposterContext);
  if (!context) throw new Error('useJournalposter må brukes innenfor JournalposterContextProvider');
  return context;
}
