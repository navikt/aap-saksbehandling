'use client';

import { BodyShort, Button, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { DevtoolWrapper } from 'components/devtools/DevtoolWrapper';
import { unntaksvurderingDevOpprettBehandlingClient } from 'lib/unntaksvurderingClientApi';
import { isSuccess } from 'lib/utils/api';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export const Unntaksvurdering1112DevTools = ({ arenasaksnummer }: { arenasaksnummer: string }) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [melding, setMelding] = useState<{ variant: 'success' | 'info' | 'error'; tekst: string }>();

  const opprett = async () => {
    setIsLoading(true);
    setMelding(undefined);
    const res = await unntaksvurderingDevOpprettBehandlingClient(arenasaksnummer);
    setIsLoading(false);

    if (!isSuccess(res)) {
      setMelding({ variant: 'error', tekst: `Feil (${res.status}): ${res.apiException.message}` });
      return;
    }
    // Backend svarer 200 med eksisterende behandling når saken allerede har en åpen behandling
    setMelding(
      res.status === 201
        ? { variant: 'success', tekst: `Opprettet behandling ${res.data.behandlingId}` }
        : { variant: 'info', tekst: `Saken har allerede en åpen behandling (${res.data.behandlingId})` }
    );
    router.refresh();
  };

  return (
    <DevtoolWrapper title="Utviklerverktøy for saken">
      <VStack gap="space-8" align="start" padding="space-8">
        <BodyShort size="small">Oppretter en behandling på arenasak {arenasaksnummer} via dev-endepunktet.</BodyShort>
        <Button size="small" variant="secondary" onClick={opprett} loading={isLoading}>
          Opprett behandling for sak
        </Button>
        {melding && <Alert variant={melding.variant}>{melding.tekst}</Alert>}
      </VStack>
    </DevtoolWrapper>
  );
};
