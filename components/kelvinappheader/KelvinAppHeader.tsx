'use client';

import { Dispatch, SetStateAction, useEffect, useEffectEvent, useState } from 'react';
import {
  ActionMenu,
  BodyShort,
  Box,
  Button,
  Heading,
  HStack,
  InternalHeader,
  Link,
  Spacer,
  Theme,
  VStack,
} from '@navikt/ds-react';
import { Kelvinsøk } from 'components/kelvinsøkeresultat/Kelvinsøk';
import { ArrowRightLeftIcon, ExternalLinkIcon, LeaveIcon, MigrationIcon, XMarkIcon } from '@navikt/aksel-icons';
import { Kelvinsøkeresultat } from 'components/kelvinsøkeresultat/Kelvinsøkeresultat';
import styles from './KelvinAppHeader.module.css';
import { AppSwitcher } from 'components/kelvinappheader/AppSwitcher';
import { isLocal, isProd } from 'lib/utils/environment';
import { LokalBrukerBytte } from 'components/lokalbrukerbytte/LokalBrukerBytte';
import { SøkeResultat } from 'app/api/kelvinsok/route';
import Endringslogg from '@navikt/endringslogg';
import { BrukerInformasjon } from 'lib/services/azure/azureUserService';
import { Roller } from 'lib/types/types';
import { useInnloggetBruker } from 'hooks/BrukerHook';
import { SisteBehandledeSakerOgOppgaver } from 'components/kelvinappheader/SisteBehandledeSakerOgOppgaver';
import { useFeatureFlag } from 'context/UnleashContext';
import { MigrerSakModal } from 'components/migrersakmodal/MigrerSakModal';

const bytteBrukerForDevOgLokalt = !isProd();
const lokalBrukerbytte = isLocal();

const Brukermeny = ({ brukerInformasjon, roller }: { brukerInformasjon: BrukerInformasjon; roller?: Roller[] }) => {
  return (
    <ActionMenu>
      <ActionMenu.Trigger>
        <InternalHeader.UserButton name={brukerInformasjon.navn} />
      </ActionMenu.Trigger>

      <ActionMenu.Content>
        <SisteBehandledeSakerOgOppgaver />

        <ActionMenu.Sub>
          <ActionMenu.SubTrigger>Mine roller</ActionMenu.SubTrigger>
          <ActionMenu.SubContent>
            {roller?.map((rolle) => (
              <ActionMenu.Item key={`brukermeny-${rolle}`} as={BodyShort}>
                {rolle}
              </ActionMenu.Item>
            ))}
          </ActionMenu.SubContent>
        </ActionMenu.Sub>

        <ActionMenu.Divider />

        <ActionMenu.Group aria-label="temp">
          {bytteBrukerForDevOgLokalt && (
            <ActionMenu.Item as="a" href={'/oauth2/login?prompt=select_account'} rel="noreferrer noopener">
              <BodyShort>Bytt bruker</BodyShort>
              <Spacer />
              <ArrowRightLeftIcon aria-hidden fontSize="1.5rem" />
            </ActionMenu.Item>
          )}

          <ActionMenu.Item as="a" href={'/oauth2/logout'} rel="noreferrer noopener">
            <BodyShort>Logg ut</BodyShort>
            <Spacer />
            <LeaveIcon aria-hidden fontSize="1.5rem" />
          </ActionMenu.Item>
        </ActionMenu.Group>

        {lokalBrukerbytte && (
          <>
            <ActionMenu.Divider />
            <LokalBrukerBytte />
          </>
        )}
      </ActionMenu.Content>
    </ActionMenu>
  );
};

function finnEndringslogg(): HTMLElement {
  return Array.from(document.getElementsByClassName('endringslogg-knapp'))[0] as HTMLElement;
}

const lokalLenkeTilSaksoversikt = isLocal();
export const KelvinAppHeader = ({ setSøkOverlay }: { setSøkOverlay: Dispatch<SetStateAction<boolean>> }) => {
  const [søkeresultat, setSøkeresultat] = useState<SøkeResultat | undefined>(undefined);
  const [endringsloggÅpen, setEndringsloggÅpen] = useState<boolean>(false);
  const [migrerSakModalÅpen, setMigrerSakModalÅpen] = useState<boolean>(false);
  const brukerInformasjon = useInnloggetBruker();
  const visMigrereSakFraArena = useFeatureFlag('VisMigrereSakFraArenaKnapp');

  const lukkSøkeresultat = () => {
    setSøkeresultat(undefined);
    setSøkOverlay(false);
  };

  const handleEscape = useEffectEvent(() => {
    if (søkeresultat) {
      lukkSøkeresultat();
    }
  });

  useEffect(() => {
    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        handleEscape();
      }
    };

    document.addEventListener('keydown', handleDocumentKeyDown);
    return () => document.removeEventListener('keydown', handleDocumentKeyDown);
  }, []);

  return (
    <div className={styles.stickyHeader}>
      {søkeresultat && <div className={styles.sokOverlay} onClick={lukkSøkeresultat} aria-hidden="true" />}
      <InternalHeader data-color={'neutral'}>
        <InternalHeader.Title href="/">
          <span className={styles.kelvinTitle}>Kelvin</span>
        </InternalHeader.Title>

        <HStack gap="space-16" marginInline="space-16">
          <Kelvinsøk setSøkeresultat={setSøkeresultat} setSøkOverlay={setSøkOverlay} />
          <Link data-color={'neutral'} href={`/oppgave/`}>
            Oppgaveliste
          </Link>

          <Link
            href={'https://metabase.ansatt.nav.no/public/dashboard/da1ad654-13a9-492c-bfa0-8cc828aab274?'}
            target="_blank"
            data-color={'neutral'}
          >
            Produksjonsstyring <ExternalLinkIcon />
          </Link>

          {lokalLenkeTilSaksoversikt && (
            <>
              <Link data-color={'neutral'} href={`/saksbehandling/saksoversikt`}>
                Saksoversikt
              </Link>
              <Link data-color={'neutral'} href="/postmottak">
                Postmottak-behandlinger
              </Link>
            </>
          )}
        </HStack>

        <div className={styles.christmasLights} aria-hidden="true" />

        {brukerInformasjon.NAVident && (
          <InternalHeader.Button
            as="div"
            onClick={() => {
              if (!endringsloggÅpen) {
                finnEndringslogg().click();
              }
              setEndringsloggÅpen(!endringsloggÅpen);
            }}
          >
            <Endringslogg
              userId={brukerInformasjon.NAVident}
              dataFetchingIntervalSeconds={60 * 15}
              appId={'AAP'}
              backendUrl={'/saksbehandling/api'}
              dataset={'production'}
              maxEntries={50}
              appName={'Kelvin'}
              alignLeft={true}
              stil={'lys'}
            />
          </InternalHeader.Button>
        )}
        {brukerInformasjon.roller.includes(Roller.SAKSBEHANDLER_NASJONAL) && visMigrereSakFraArena && (
          <>
            <InternalHeader.Button as="button" onClick={() => setMigrerSakModalÅpen(!migrerSakModalÅpen)}>
              <MigrationIcon title="Migrer sak" />
            </InternalHeader.Button>
            <Theme theme={'light'}>
              <MigrerSakModal isOpen={migrerSakModalÅpen} onClose={() => setMigrerSakModalÅpen(false)} />
            </Theme>
          </>
        )}
        <AppSwitcher />
        <Brukermeny brukerInformasjon={brukerInformasjon} roller={brukerInformasjon.roller} />
      </InternalHeader>
      {søkeresultat && (
        <Theme theme={'dark'}>
          <Box background={'neutral-moderateA'} className={styles.kelvinAppHeaderSearchResult}>
            <VStack padding="space-16">
              <HStack justify={'space-between'}>
                <Heading size="small" spacing>
                  Søkeresultater
                </Heading>
                <Button
                  data-color="neutral"
                  variant={'primary'}
                  size={'small'}
                  icon={<XMarkIcon />}
                  onClick={lukkSøkeresultat}
                >
                  Lukk
                </Button>
              </HStack>

              <Kelvinsøkeresultat søkeresultat={søkeresultat} />
            </VStack>
          </Box>
        </Theme>
      )}
    </div>
  );
};
