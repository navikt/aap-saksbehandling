'use client';

import { ReactNode } from 'react';
import { BodyShort } from '@navikt/ds-react';
import useSWR from 'swr';

import { Alert } from 'components/alert/Alert';
import { Dokumentvisning } from 'components/postmottak/dokumentvisning/Dokumentvisning';
import { SplitVindu } from 'components/splitvindu/SplitVindu';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { clientHentAlleDokumenterPåSak, clientHentDokument } from 'lib/dokumentClientApi';
import { isError } from 'lib/utils/api';

interface Props {
  journalpostId: string | null;
  children: ReactNode;
}

export const UtenlandsoppholdSplitVindu = ({ journalpostId, children }: Props) => {
  return journalpostId ? (
    // Behandlingen ble opprettet automatisk fra søknad og har journalpostId. Vi viser derfor splitvindu med dokumentvisning.
    <SplitVindu
      dokumentvisning={({ erUtvidet, settErUtvidet }) => (
        <UtenlandsoppholdDokumenter journalpostId={journalpostId} erUtvidet={erUtvidet} settErUtvidet={settErUtvidet} />
      )}
    >
      {children}
    </SplitVindu>
  ) : (
    // Behandlingen ble opprettet manuelt. Skjemaet skal vises i full bredde, uten splitvindu.
    children
  );
};

interface DokumenterProps {
  journalpostId: string;
  erUtvidet: boolean;
  settErUtvidet: (erUtvidet: boolean) => void;
}

const UtenlandsoppholdDokumenter = ({ journalpostId, erUtvidet, settErUtvidet }: DokumenterProps) => {
  const { saksnummer } = useParamsMedType();
  const { data: journalposterPåSak } = useSWR(`api/dokumenter/sak/${saksnummer}`, () =>
    clientHentAlleDokumenterPåSak(saksnummer)
  );
  if (!journalposterPåSak) {
    return <BodyShort role="status">Henter dokumenter …</BodyShort>;
  }
  if (isError(journalposterPåSak)) {
    return <Alert variant="error">Kunne ikke hente dokumentene i saken.</Alert>;
  }

  const journalpost = journalposterPåSak.data.find((journalpost) => journalpost.journalpostId === journalpostId);

  return journalpost && journalpost.dokumenter.length > 0 ? (
    <Dokumentvisning
      key={journalpostId}
      journalpostId={Number(journalpostId)}
      dokumenter={journalpost.dokumenter.map(({ dokumentInfoId, tittel }) => ({ dokumentInfoId, tittel }))}
      isExpanded={erUtvidet}
      setIsExpandedAction={settErUtvidet}
      hentDokument={clientHentDokument}
    />
  ) : (
    <Alert variant="warning">Fant ingen dokumenter for journalpost {journalpostId}.</Alert>
  );
};
