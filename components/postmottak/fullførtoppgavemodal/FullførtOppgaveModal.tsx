'use client';

import { CheckmarkCircleIcon } from '@navikt/aksel-icons';
import { BodyLong, Button, Dialog, HStack } from '@navikt/ds-react';
import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BehandlingFlytOgTilstand } from 'lib/types/postmottakTypes';

interface Props {
  nesteBehandlingId: string | undefined | null;
  nesteTypeBehandling?: BehandlingFlytOgTilstand['visning']['typeBehandling'];
  typeBehandling: BehandlingFlytOgTilstand['visning']['typeBehandling'];
  samtykkeGodkjent?: boolean;
  opprettedeDokumentbehandlinger?: { referanse: string; journalpostId: number }[];
}

export const FullførtOppgaveModal = ({
  nesteBehandlingId,
  nesteTypeBehandling,
  typeBehandling,
  samtykkeGodkjent,
  opprettedeDokumentbehandlinger = [],
}: Props) => {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const descriptionId = useId();
  const router = useRouter();
  const nesteErUnder18 = nesteTypeBehandling === 'Under18';
  const nesteOppgave = nesteErUnder18
    ? {
        melding:
          'Dokumentet er journalført og det har blitt opprettet en ny oppgave for å vurdere samtykke for barn under 18 år.',
        knapp: 'Vurder samtykke',
      }
    : {
        melding:
          'Dokumentet er journalført og det har blitt opprettet en ny oppgave for å digitalisere dokumentet. Start digitalisering for å fullføre hele dokumenthåndteringen.',
        knapp: 'Start digitalisering av dokumentet',
      };
  const visGodkjentSamtykke =
    typeBehandling === 'Under18' && samtykkeGodkjent && opprettedeDokumentbehandlinger.length > 0;
  const énDokumentbehandling = opprettedeDokumentbehandlinger.length === 1;
  let heading = typeBehandling === 'Journalføring' ? 'Dokumentet er journalført' : 'Du har fullført oppgaven';
  let message = nesteBehandlingId
    ? nesteOppgave.melding
    : 'Gå tilbake til oppgavelisten for å starte på neste oppgave.';
  if (visGodkjentSamtykke) {
    heading = 'Samtykke er godkjent';
    message = énDokumentbehandling
      ? 'Samtykke er godkjent og det har blitt opprettet en ny oppgave for å digitalisere søknaden. Start digitalisering for å fullføre hele dokumenthåndteringen.'
      : 'Samtykke er godkjent og det har blitt opprettet nye oppgaver for å digitalisere søknadene. Start digitalisering for å fullføre hele dokumenthåndteringen.';
  }
  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <Dialog.Popup width="large" closeOnOutsideClick={false} aria-describedby={descriptionId}>
        <Dialog.Header>
          <Dialog.Title>
            <HStack as="span" gap="space-4" align="center" wrap={false}>
              <CheckmarkCircleIcon aria-hidden fontSize="inherit" />
              <span>{heading}</span>
            </HStack>
          </Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <BodyLong id={descriptionId}>{message}</BodyLong>
        </Dialog.Body>
        <Dialog.Footer>
          <HStack width="100%" gap="space-16" justify="end" paddingBlock="space-0 space-4">
            <Button
              variant={nesteBehandlingId || opprettedeDokumentbehandlinger.length > 0 ? 'secondary' : 'primary'}
              type="button"
              onClick={() => router.push('/oppgave')}
            >
              Gå til oppgavelisten
            </Button>
            {nesteBehandlingId && (
              <Button type="button" onClick={() => router.push(`/postmottak/${nesteBehandlingId}`)}>
                {nesteOppgave.knapp}
              </Button>
            )}
            {opprettedeDokumentbehandlinger.map(({ referanse, journalpostId }) => (
              <Button key={referanse} type="button" onClick={() => router.push(`/postmottak/${referanse}`)}>
                {énDokumentbehandling
                  ? visGodkjentSamtykke
                    ? 'Digitaliser søknaden'
                    : 'Gå til behandlingen'
                  : `Gå til behandling for journalpost ${journalpostId}`}
              </Button>
            ))}
          </HStack>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
};
