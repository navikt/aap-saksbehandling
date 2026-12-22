'use client';

import { ReactNode, useState } from 'react';
import { BodyShort, Select, VStack } from '@navikt/ds-react';
import useSWR from 'swr';

import { Alert } from 'components/alert/Alert';
import { Dokumentvisning } from 'components/postmottak/dokumentvisning/Dokumentvisning';
import { SplitVindu } from 'components/splitvindu/SplitVindu';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { clientHentAlleDokumenterPåSak, clientHentDokument } from 'lib/dokumentClientApi';
import { isError } from 'lib/utils/api';
import { formaterDatoForFrontend } from 'lib/utils/date';

interface Props {
  children: ReactNode;
  /** Journalposten som opprettet behandlingen. `null` når behandlingen er opprettet manuelt. */
  journalpostId: string | null;
  /** Søknader om utenlandsopphold i saken som er behandlet. Brukes når behandlingen er opprettet manuelt. */
  behandledeJournalpostIder: string[];
}

export const UtenlandsoppholdSplitVindu = ({ children, journalpostId, behandledeJournalpostIder }: Props) => {
  const journalpostIder = journalpostId ? [journalpostId] : behandledeJournalpostIder;

  return (
    <SplitVindu
      dokumentvisning={({ erUtvidet, settErUtvidet }) => (
        <UtenlandsoppholdDokumenter
          journalpostIder={journalpostIder}
          erUtvidet={erUtvidet}
          settErUtvidet={settErUtvidet}
        />
      )}
    >
      {children}
    </SplitVindu>
  );
};

interface DokumenterProps {
  journalpostIder: string[];
  erUtvidet: boolean;
  settErUtvidet: (erUtvidet: boolean) => void;
}

const UtenlandsoppholdDokumenter = ({ journalpostIder, erUtvidet, settErUtvidet }: DokumenterProps) => {
  const { saksnummer } = useParamsMedType();
  const { data: journalposterPåSak } = useSWR(`api/dokumenter/sak/${saksnummer}`, () =>
    clientHentAlleDokumenterPåSak(saksnummer)
  );
  const [valgtJournalpostId, settValgtJournalpostId] = useState<string>();

  if (journalpostIder.length === 0) {
    return <BodyShort>Ingen behandlede søknader om utenlandsopphold i saken.</BodyShort>;
  }
  if (!journalposterPåSak) {
    return <BodyShort role="status">Henter dokumenter …</BodyShort>;
  }
  if (isError(journalposterPåSak)) {
    return <Alert variant="error">Kunne ikke hente dokumentene i saken.</Alert>;
  }

  const journalposter = journalpostIder.map((id) => ({
    id,
    journalpost: journalposterPåSak.data.find((journalpost) => journalpost.journalpostId === id),
  }));
  const aktivId = journalpostIder.includes(valgtJournalpostId ?? '') ? valgtJournalpostId! : journalpostIder[0];
  const aktiv = journalposter.find(({ id }) => id === aktivId)?.journalpost;

  return (
    <VStack gap="space-8">
      {journalpostIder.length > 1 && (
        <Select
          label="Søknad om opphold i utlandet"
          size="small"
          value={aktivId}
          onChange={(e) => settValgtJournalpostId(e.target.value)}
        >
          {journalposter.map(({ id, journalpost }) => (
            <option key={id} value={id}>
              {journalpost?.datoOpprettet ? `${formaterDatoForFrontend(journalpost.datoOpprettet)} – ` : ''}
              {journalpost?.tittel ?? 'Søknad'} ({id})
            </option>
          ))}
        </Select>
      )}
      {aktiv && aktiv.dokumenter.length > 0 ? (
        <Dokumentvisning
          key={aktivId}
          journalpostId={Number(aktivId)}
          dokumenter={aktiv.dokumenter.map(({ dokumentInfoId, tittel }) => ({ dokumentInfoId, tittel }))}
          isExpanded={erUtvidet}
          setIsExpandedAction={settErUtvidet}
          hentDokument={clientHentDokument}
        />
      ) : (
        <Alert variant="warning">Fant ingen dokumenter for journalpost {aktivId}.</Alert>
      )}
    </VStack>
  );
};
