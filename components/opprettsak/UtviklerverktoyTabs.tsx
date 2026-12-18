'use client';

import { Tabs } from '@navikt/ds-react';
import { TestVisningBasePath } from 'lib/types/testvisning';

import { DevtoolWrapper } from 'components/devtools/DevtoolWrapper';

import { SimulerJournalpostHendelse } from './SimulerJournalpostHendelse';
import { OpprettSakLocal } from 'components/opprettsak/OpprettSakLocal';

export const UtviklerverktoyTabs = ({ basePath }: { basePath: TestVisningBasePath }) => (
  <DevtoolWrapper title="Utviklerverktøy">
    <Tabs defaultValue="opprett-sak">
      <Tabs.List>
        <Tabs.Tab value="opprett-sak" label="Opprett sak" />
        <Tabs.Tab value="simuler-journalpost-hendelse" label="Simuler journalpost-hendelse" />
      </Tabs.List>
      <Tabs.Panel value="opprett-sak">
        <OpprettSakLocal basePath={basePath} />
      </Tabs.Panel>
      <Tabs.Panel value="simuler-journalpost-hendelse">
        <SimulerJournalpostHendelse />
      </Tabs.Panel>
    </Tabs>
  </DevtoolWrapper>
);
