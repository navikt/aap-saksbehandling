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
  opprettedeDokumentbehandlinger?: { referanse: string; journalpostId: number }[];
}

export const FullførtOppgaveModal = ({
  nesteBehandlingId,
  nesteTypeBehandling,
  typeBehandling,
  opprettedeDokumentbehandlinger = [],
}: Props) => {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const descriptionId = useId();
  const router = useRouter();
  const nesteErUnder18 = nesteTypeBehandling === 'Under18';
  const heading = typeBehandling === 'Journalføring' ? 'Dokumentet er journalført' : 'Du har fullført oppgaven';
  const message = nesteBehandlingId
    ? nesteErUnder18
      ? 'Dokumentet er journalført og det har blitt opprettet en ny oppgave for å vurdere samtykke for barn under 18 år.'
      : 'Dokumentet er journalført og det har blitt opprettet en ny oppgave for å digitalisere dokumentet. Start digitalisering for å fullføre hele dokumenthåndteringen.'
    : 'Gå tilbake til oppgavelisten for å starte på neste oppgave.';
  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <Dialog.Popup width="43.75rem" closeOnOutsideClick={false} aria-describedby={descriptionId}>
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
                {nesteErUnder18 ? 'Vurder samtykke' : 'Start digitalisering av dokumentet'}
              </Button>
            )}
            {opprettedeDokumentbehandlinger.map(({ referanse, journalpostId }) => (
              <Button key={referanse} type="button" onClick={() => router.push(`/postmottak/${referanse}`)}>
                {opprettedeDokumentbehandlinger.length === 1
                  ? 'Gå til behandlingen'
                  : `Gå til behandling for journalpost ${journalpostId}`}
              </Button>
            ))}
          </HStack>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
};
