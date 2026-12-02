'use client';

import { Tabs } from '@navikt/ds-react';
import { type ReactNode, useTransition } from 'react';
import { lagreTestvisning } from 'lib/actions/testvisning';
import { TestVisningBasePath } from 'lib/types/testvisning';

export const TestvisningTabs = ({
  aktivtTestView,
  children,
}: {
  aktivtTestView: TestVisningBasePath;
  children: ReactNode;
}) => {
  const [lagrer, startTransition] = useTransition();

  return (
    <Tabs
      value={aktivtTestView}
      aria-busy={lagrer}
      onChange={(value) => {
        startTransition(async () => {
          await lagreTestvisning(
            value === TestVisningBasePath.SAK ? TestVisningBasePath.SAK : TestVisningBasePath.BEHANDLING
          );
        });
      }}
    >
      <Tabs.List aria-label="Aktiv visning">
        <Tabs.Tab value={TestVisningBasePath.SAK} label="Saker" disabled={lagrer} />
        <Tabs.Tab value={TestVisningBasePath.BEHANDLING} label="Behandlinger" disabled={lagrer} />
      </Tabs.List>

      {children}
    </Tabs>
  );
};
