'use client';

import { BodyShort, Button, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { useJournalposter } from 'context/postmottak/JournalposterContext';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { Under18Dokumentvisning } from './Under18Dokumentvisning';

interface Props {
  journalpostId: number;
  erUtvidet: boolean;
  settErUtvidetAction: (erUtvidet: boolean) => void;
}

export const JournalpostDokumentvisning = ({ journalpostId, erUtvidet, settErUtvidetAction }: Props) => {
  const { journalposter, finnesNesteSide, isLoading, isValidating, error, lastFlere, prøvIgjen } = useJournalposter();
  const alleDokumenter = journalposter.flatMap((journalpost) =>
    journalpost.dokumenter.map((dokument) => ({
      ...dokument,
      journalpostId: journalpost.journalpostId,
      journalpostDato: journalpost.dato,
      beskrivelse: `${journalpost.tittel || 'Journalpost'} ${journalpost.journalpostId}${journalpost.dato ? ` (${formaterDatoForFrontend(journalpost.dato)})` : ''}`,
    }))
  );

  return (
    <VStack gap="space-8">
      {isLoading && <BodyShort role="status">Henter journalposter …</BodyShort>}
      {error && (
        <Alert variant="error">
          Kunne ikke hente journalpostlisten.
          <Button type="button" variant="tertiary" size="small" loading={isValidating} onClick={() => prøvIgjen()}>
            Prøv igjen
          </Button>
        </Alert>
      )}
      {finnesNesteSide && !error && (
        <Button type="button" variant="tertiary" size="small" loading={isValidating} onClick={() => lastFlere()}>
          Last flere journalposter
        </Button>
      )}
      <Under18Dokumentvisning
        journalpostId={String(journalpostId)}
        dokumenter={alleDokumenter}
        erUtvidet={erUtvidet}
        settErUtvidetAction={settErUtvidetAction}
      />
    </VStack>
  );
};
