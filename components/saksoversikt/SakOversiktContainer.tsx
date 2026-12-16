'use client';

import { EnvelopeClosedIcon, FileTextIcon, PersonIcon, TasklistIcon } from '@navikt/aksel-icons';
import { Box, Page, Tabs, VStack } from '@navikt/ds-react';
import { AktivitetspliktTrekk } from 'components/saksoversikt/aktivitetsplikttrekk/AktivitetspliktTrekk';
import { ArenaSakerListe } from 'components/saksoversikt/ArenaSakerListe';
import { BrevOversikt } from 'components/saksoversikt/BrevOversikt';
import { DokumentOversikt } from 'components/saksoversikt/dokumentoversikt/DokumentOversikt';
import { GosysOppgaverForPerson } from 'components/saksoversikt/gosysoppgaver/GosysOppgaverForPerson';
import { MeldekortOversikt } from 'components/saksoversikt/meldekortoversikt/MeldekortOversikt';
import { SakMedBehandlinger } from 'components/saksoversikt/SakMedBehandlinger';
import { useFeatureFlag } from 'context/UnleashContext';
import { useGosysOppgaverForPerson } from 'hooks/saksbehandling/GosysOppgaverForPersonHook';
import { SakerResponse } from 'lib/services/apiinternservice/apiInternServiceDTOs';
import { RettighetsinfoDto, SaksInfo } from 'lib/types/types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

enum Tab {
  OVERSIKT = 'OVERSIKT',
  DOKUMENTER = 'DOKUMENTER',
  BREV = 'BREV',
  MELDEKORT = 'MELDEKORT',
  TREKK = 'TREKK',
  GOSYS_OPPGAVER = 'GOSYS_OPPGAVER',
}

export const SakOversiktContainer = ({
  sak,
  rettighetsinfo,
  arenaSaker,
  gosysUrl,
}: {
  sak: SaksInfo;
  rettighetsinfo: RettighetsinfoDto | null;
  arenaSaker: SakerResponse | null;
  gosysUrl?: string;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { antallTreff } = useGosysOppgaverForPerson();
  const erBrevEnabled = useFeatureFlag('BrevOversikt');

  const [tab, setTab] = useState(searchParams.get('t') || Tab.OVERSIKT);

  const changeActiveTab = (newTab: Tab) => {
    setTab(newTab);
    router.replace(`?t=${newTab}`);
  };

  return (
    <Page>
      <Page.Block width="2xl" style={{ padding: '0 var(--ax-space-32)' }}>
        <Tabs defaultValue={tab} onChange={(value) => changeActiveTab(value as Tab)}>
          <Tabs.List>
            <Tabs.Tab label="Oversikt" value={Tab.OVERSIKT} icon={<PersonIcon />} />
            <Tabs.Tab label="Dokumenter" value={Tab.DOKUMENTER} icon={<FileTextIcon />} />
            {erBrevEnabled && <Tabs.Tab label="Brev" value={Tab.BREV} icon={<EnvelopeClosedIcon />} />}
            <Tabs.Tab label={`Gosys-oppgaver (${antallTreff})`} value={Tab.GOSYS_OPPGAVER} icon={<FileTextIcon />} />
            <Tabs.Tab label="Meldekort" value={Tab.MELDEKORT} icon={<TasklistIcon />} />
            <Tabs.Tab label="Aktivitetsplikt 11-9 trekk" value={Tab.TREKK} icon={<FileTextIcon />} />
          </Tabs.List>

          <Box marginBlock="space-32">
            <Tabs.Panel value={Tab.OVERSIKT}>
              <VStack gap="space-32">
                <SakMedBehandlinger sak={sak} rettighetsinfo={rettighetsinfo} />
                {arenaSaker && <ArenaSakerListe arenaSaker={arenaSaker} />}
              </VStack>
            </Tabs.Panel>

            <Tabs.Panel value={Tab.DOKUMENTER}>
              <DokumentOversikt sak={sak} />
            </Tabs.Panel>

            {erBrevEnabled && (
              <Tabs.Panel value={Tab.BREV}>
                <BrevOversikt key={sak.saksnummer} saksnummer={sak.saksnummer} />
              </Tabs.Panel>
            )}

            <Tabs.Panel value={Tab.GOSYS_OPPGAVER}>
              <GosysOppgaverForPerson gosysUrl={gosysUrl} />
            </Tabs.Panel>

            <Tabs.Panel value={Tab.MELDEKORT}>
              <MeldekortOversikt sak={sak} />
            </Tabs.Panel>

            <Tabs.Panel value={Tab.TREKK}>
              <AktivitetspliktTrekk sak={sak} />
            </Tabs.Panel>
          </Box>
        </Tabs>
      </Page.Block>
    </Page>
  );
};
