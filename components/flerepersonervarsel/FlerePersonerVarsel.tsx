'use client';

import { Box, LocalAlert } from '@navikt/ds-react';
import { useAndreApnePersoner } from 'hooks/saksbehandling/useAndreApnePersoner';

export function FlerePersonerVarsel({ personReferanse }: { personReferanse: string }) {
  const status = useAndreApnePersoner(personReferanse);

  // Regionen må finnes i DOM før innholdet dukker opp, ellers leses ikke varselet opp.
  return (
    <div aria-live="polite">
      {status === 'flere-personer' && (
        <Box margin="space-4">
          <LocalAlert status="warning" size="small">
            <LocalAlert.Header>
              <LocalAlert.Title as="div">Flere personer er åpne</LocalAlert.Title>
            </LocalAlert.Header>
            <LocalAlert.Content>
              Du har saker for ulike personer åpne i flere faner eller vinduer. Kontroller at du jobber i riktig sak.
            </LocalAlert.Content>
          </LocalAlert>
        </Box>
      )}
    </div>
  );
}
