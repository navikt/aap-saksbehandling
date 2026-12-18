'use client';

import { BodyShort, Button, Chips, HStack, Heading, Table, Tag, Tooltip, VStack } from '@navikt/ds-react';
import { useFeatureFlag } from 'context/UnleashContext';
import { useHentOppgaverForSak } from 'hooks/oppgave/OppgaverPåSakHook';
import { usePostmottakBehandlinger } from 'hooks/postmottak/PostmottakBehandlingerHook';
import { Dato } from 'lib/types/Dato';
import { RettighetsinfoDto, SaksInfo, Vurderingsbehov } from 'lib/types/types';
import {
  erAktivFørstegangsbehandling,
  erAvsluttet,
  erAvsluttetFørstegangsbehandling,
  formatterÅrsakTilOpprettelseTilTekst,
} from 'lib/utils/behandling';
import { formaterDatoMedTidspunktForFrontend } from 'lib/utils/date';
import { isLocal } from 'lib/utils/environment';
import { mapTypeBehandlingTilTekst } from 'lib/utils/oversettelser';
import { formaterVurderingsbehov } from 'lib/utils/vurderingsbehov';
import { capitalize } from 'lodash';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Alert } from 'components/alert/Alert';
import { Kort } from 'components/kort/Kort';
import { BehandlingButtons } from 'components/saksoversikt/BehandlingButtons';
import { SakDevTools } from 'components/saksoversikt/SakDevTools';

import { BehandlingsflytEllerPostmottakBehandling } from './types';

/**
 * Slår sammen duplikater i vurderingsbehov og legger til en teller for hvor mange ganger hvert behov forekommer.
 * Eksempel: ["MELDEKORT", "MELDEKORT", "MELDEKORT", "SØKNAD"] vises som 'Meldekort (3), Søknad'
 **/
function formaterVurderingsbehovMedTeller(behov: Vurderingsbehov[]): string {
  const teller = behov.reduce<Record<string, number>>((acc, b) => {
    acc[b] = (acc[b] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(teller)
    .map(([b, antall]) =>
      antall > 1
        ? `${formaterVurderingsbehov(b as Vurderingsbehov)} (${antall})`
        : formaterVurderingsbehov(b as Vurderingsbehov)
    )
    .join(', ');
}

export const SakMedBehandlinger = ({
  sak,
  rettighetsinfo,
}: {
  sak: SaksInfo;
  rettighetsinfo: RettighetsinfoDto | null;
}) => {
  const router = useRouter();

  const [visMeldekortbehandlinger, setVisMeldekortbehandlinger] = useState(false);
  const [visPostmottakBehandlinger, setVisPostmottakBehandlinger] = useState(false);
  const [feilmelding, setFeilmelding] = useState<string | undefined>(undefined);

  const behandlinger = visMeldekortbehandlinger
    ? sak.behandlinger
    : sak.behandlinger.filter((b) => b.årsakTilOpprettelse !== 'MELDEKORT' || b.erGjeldende);

  const postmottakBehandlinger: BehandlingsflytEllerPostmottakBehandling[] = usePostmottakBehandlinger(sak.ident);

  const behandlingerMapped: BehandlingsflytEllerPostmottakBehandling[] = behandlinger.map((behandling) => ({
    kilde: 'BEHANDLINGSFLYT',
    behandling: behandling,
  }));

  const alleBehandlinger: BehandlingsflytEllerPostmottakBehandling[] = behandlingerMapped.concat(
    postmottakBehandlinger.filter((b) => !erAvsluttet(b.behandling) || visPostmottakBehandlinger)
  );

  const kanRevurdere = !sak.søknadErTrukket;

  const kanRegistrerebrudd = sak.behandlinger.some((behandling) => erAvsluttetFørstegangsbehandling(behandling));

  const utenlandsoppholdBehandlingErEnablet = useFeatureFlag('UtenlandsoppholdBehandling');
  const harÅpenUtenlandsoppholdBehandling = sak.behandlinger.some(
    (behandling) => behandling.typeBehandling === 'Utenlandsopphold' && !erAvsluttet(behandling)
  );
  const kanOppretteUtenlandsoppholdBehandling =
    utenlandsoppholdBehandlingErEnablet && !harÅpenUtenlandsoppholdBehandling;

  const åpne = alleBehandlinger.filter((b) => !erAvsluttet(b.behandling));

  const avsluttede = alleBehandlinger?.filter((b) => erAvsluttet(b.behandling));
  const åpneOppgaverPåSak = useHentOppgaverForSak(sak.saksnummer).oppgaver.filter((oppgave) =>
    åpne.some((b) => b.behandling.referanse === oppgave.behandlingsreferanse)
  );

  function hentTildeling(referanse: string) {
    const oppgaveForBehandling = åpneOppgaverPåSak.find((oppgave) => oppgave.behandlingsreferanse === referanse);
    if (!oppgaveForBehandling) {
      return 'Kunne ikke hente tildeling.';
    }
    return oppgaveForBehandling.reservertAvNavn ?? oppgaveForBehandling.reservertAvIdent ?? 'Ledig';
  }

  return (
    <Kort background="default">
      <VStack gap="space-32">
        <VStack>
          <HStack justify="space-between">
            <Heading size="large">Sak {sak.saksnummer}</Heading>
            <HStack gap="space-16">
              <Button
                variant="secondary"
                size="small"
                onClick={() => router.push(`/saksbehandling/sak/${sak.saksnummer}/klage`)}
              >
                Opprett klage
              </Button>
              {kanRegistrerebrudd && (
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => router.push(`/saksbehandling/sak/${sak.saksnummer}/aktivitet`)}
                >
                  Vurder aktivitetsplikt
                </Button>
              )}

              {kanOppretteUtenlandsoppholdBehandling && (
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => router.push(`/saksbehandling/sak/${sak.saksnummer}/utenlandsopphold`)}
                >
                  Vurder utenlandsopphold
                </Button>
              )}

              {kanRevurdere && (
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => router.push(`/saksbehandling/sak/${sak.saksnummer}/revurdering`)}
                >
                  Opprett {erAktivFørstegangsbehandling(sak.behandlinger) ? 'vurdering' : 'revurdering'}
                </Button>
              )}

              {kanRevurdere && (
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => router.push(`/saksbehandling/sak/${sak.saksnummer}/oppfolging`)}
                >
                  Opprett oppfølgingsoppgave
                </Button>
              )}
            </HStack>
          </HStack>
          {rettighetsinfo?.sisteDagMedRett && (
            <BodyShort>{`Siste dag med rett: ${new Dato(rettighetsinfo.sisteDagMedRett).formaterForFrontend()}`}</BodyShort>
          )}
        </VStack>
        <VStack gap="space-16">
          <Heading size="xsmall">Behandlinger</Heading>
          {feilmelding && <Alert variant={'error'}>{feilmelding}</Alert>}
          <Chips>
            <Chips.Toggle
              selected={visMeldekortbehandlinger}
              onClick={() => setVisMeldekortbehandlinger(!visMeldekortbehandlinger)}
            >
              Meldekortbehandlinger
            </Chips.Toggle>
            <Chips.Toggle
              selected={visPostmottakBehandlinger}
              onClick={() => setVisPostmottakBehandlinger(!visPostmottakBehandlinger)}
            >
              Journalføring og dokumenthåndtering
            </Chips.Toggle>
          </Chips>
        </VStack>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Opprettet</Table.HeaderCell>
              <Table.HeaderCell>Type</Table.HeaderCell>
              <Table.HeaderCell>Årsak</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              <Table.HeaderCell>Vurderingsbehov</Table.HeaderCell>
              <Table.HeaderCell>Tildelt</Table.HeaderCell>
              <Table.HeaderCell align="right">Handlinger</Table.HeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {åpne.concat(avsluttede).map((behandling) => (
              <Table.Row key={behandling.behandling.referanse}>
                <Table.DataCell>{formaterDatoMedTidspunktForFrontend(behandling.behandling.opprettet)}</Table.DataCell>
                <Table.DataCell>
                  {mapTypeBehandlingTilTekst(behandling.behandling.typeBehandling)}{' '}
                  {behandling.kilde == 'BEHANDLINGSFLYT' && behandling.behandling.erGjeldende && (
                    <Tooltip content="Gjeldene behandling er det siste fattede vedtaket på saken.">
                      <Tag variant="moderate" data-color="success" size="small">
                        Gjeldende vedtak
                      </Tag>
                    </Tooltip>
                  )}
                </Table.DataCell>
                <Table.DataCell>
                  {behandling.kilde === 'BEHANDLINGSFLYT'
                    ? formatterÅrsakTilOpprettelseTilTekst(behandling.behandling.årsakTilOpprettelse)
                    : null}
                </Table.DataCell>
                <Table.DataCell>{capitalize(behandling.behandling.status)}</Table.DataCell>
                <Table.DataCell>
                  {behandling.kilde === 'BEHANDLINGSFLYT'
                    ? formaterVurderingsbehovMedTeller(behandling.behandling.vurderingsbehov as Vurderingsbehov[])
                    : null}
                </Table.DataCell>
                <Table.DataCell>
                  {!erAvsluttet(behandling.behandling) && hentTildeling(behandling.behandling.referanse)}
                </Table.DataCell>
                <Table.DataCell>
                  <BehandlingButtons
                    key={behandling.behandling.referanse}
                    sak={sak}
                    behandling={behandling}
                    oppgavePåBehandling={åpneOppgaverPåSak.find(
                      (oppgave) => oppgave.behandlingsreferanse === behandling.behandling.referanse
                    )}
                    setFeilmelding={setFeilmelding}
                  ></BehandlingButtons>
                </Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
        {isLocal() && (
          <SakDevTools
            saksnummer={sak.saksnummer}
            ident={sak.ident}
            behandlinger={sak.behandlinger.map((e) => ({ referanse: e.referanse, type: e.typeBehandling }))}
          />
        )}
      </VStack>
    </Kort>
  );
};
