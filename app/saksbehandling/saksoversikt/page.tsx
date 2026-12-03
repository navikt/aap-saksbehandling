import { AlleSakerListe } from 'components/saksliste/AlleSakerListe';
import { isDev, isLocal, isProd } from 'lib/utils/environment';
import OpprettSakTest from 'components/opprettsak/OpprettSakTest';
import { UtviklerverktoyTabs } from 'components/opprettsak/UtviklerverktoyTabs';
import { Suspense } from 'react';
import { PageBlock } from '@navikt/ds-react/Page';
import { Page } from '@navikt/ds-react';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { SisteBehandlinger } from 'components/behandlingsliste/SisteBehandlinger';
import { TestvisningTabs } from 'components/opprettsak/TestvisningTabs';
import { TestVisningBasePath } from 'lib/types/testvisning';
import { TabsPanel } from '@navikt/ds-react/Tabs';
import { Spinner } from 'components/felles/Spinner';

const SaksoversiktPage = async () => {
  if (isProd()) {
    redirect('/oppgave');
  }

  const cookieStore = await cookies();
  const basePath = (cookieStore.get('test-view')?.value || TestVisningBasePath.SAK) as TestVisningBasePath;

  return (
    <Page>
      <PageBlock width="2xl">
        {isLocal() && <UtviklerverktoyTabs basePath={basePath} />}
        {isDev() && <OpprettSakTest basePath={basePath} />}

        {!isProd() && (
          <TestvisningTabs aktivtTestView={basePath}>
            <Suspense fallback={<Spinner label="Laster ..." />}>
              <TabsPanel value={TestVisningBasePath.SAK}>
                <AlleSakerListe />
              </TabsPanel>
              <TabsPanel value={TestVisningBasePath.BEHANDLING}>
                <SisteBehandlinger />
              </TabsPanel>
            </Suspense>
          </TestvisningTabs>
        )}
      </PageBlock>
    </Page>
  );
};

export default SaksoversiktPage;
