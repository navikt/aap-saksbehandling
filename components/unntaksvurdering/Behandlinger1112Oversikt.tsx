'use client';

import { EyeIcon } from '@navikt/aksel-icons';
import { BodyShort, Button, HStack, Heading, Table, VStack } from '@navikt/ds-react';
import { Kort } from 'components/kort/Kort';
import { Unntaksvurdering1112DevTools } from 'components/unntaksvurdering/Unntaksvurdering1112DevTools';
import { BehandlingOversikt1112, Vurdering1112Status } from 'lib/types/unntaksvurderingTypes';
import { formaterDatoMedTidspunktForFrontend } from 'lib/utils/date';
import { isLocal } from 'lib/utils/environment';
import { useRouter } from 'next/navigation';

const statusTekst: Record<Vurdering1112Status, string> = {
  ÅPEN: 'Åpen',
  TIL_BESLUTNING: 'Til beslutning',
  SENDT_TILBAKE: 'Sendt tilbake',
  BESLUTTET: 'Besluttet',
  AVSLUTTET: 'Avsluttet – 11-12 er ikke relevant',
};

const erAvsluttet = (behandling: BehandlingOversikt1112) =>
  behandling.status === 'BESLUTTET' || behandling.status === 'AVSLUTTET';

interface Props {
  arenasaksnummer: string;
  behandlinger: BehandlingOversikt1112[];
}

export const Behandlinger1112Oversikt = ({ arenasaksnummer, behandlinger }: Props) => {
  const router = useRouter();

  // Backend gir eldste først. Som i saksoversikten i Kelvin: åpne øverst, nyeste først innenfor hver gruppe.
  const nyesteFørst = [...behandlinger].reverse();
  const sorterte = nyesteFørst.filter((b) => !erAvsluttet(b)).concat(nyesteFørst.filter(erAvsluttet));

  return (
    <Kort background="default">
      <VStack gap="space-32">
        <Heading size="large">Arenasak {arenasaksnummer}</Heading>
        <VStack gap="space-16">
          <Heading size="xsmall">Behandlinger</Heading>
          {sorterte.length === 0 ? (
            <BodyShort>Saken har ingen behandlinger.</BodyShort>
          ) : (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell>Opprettet</Table.HeaderCell>
                  <Table.HeaderCell>Type</Table.HeaderCell>
                  <Table.HeaderCell>Status</Table.HeaderCell>
                  <Table.HeaderCell>Tildelt</Table.HeaderCell>
                  <Table.HeaderCell align="right">Handlinger</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {sorterte.map((behandling) => {
                  const åpen = !erAvsluttet(behandling);
                  return (
                    <Table.Row key={behandling.behandlingId}>
                      <Table.DataCell>{formaterDatoMedTidspunktForFrontend(behandling.opprettetTid)}</Table.DataCell>
                      <Table.DataCell>Unntaksvurdering § 11-12</Table.DataCell>
                      <Table.DataCell>{statusTekst[behandling.status]}</Table.DataCell>
                      {/* TODO: Tildeling er ikke støttet i aap-unntaksvurdering ennå */}
                      <Table.DataCell>{åpen && 'Ikke tilgjengelig ennå'}</Table.DataCell>
                      <Table.DataCell>
                        <HStack justify="end">
                          <Button
                            size="small"
                            type="button"
                            variant="secondary"
                            icon={!åpen && <EyeIcon aria-hidden />}
                            onClick={() =>
                              router.push(
                                `/unntaksvurdering/${encodeURIComponent(arenasaksnummer)}/${encodeURIComponent(behandling.behandlingId)}`
                              )
                            }
                          >
                            {åpen ? 'Åpne' : 'Vis'}
                          </Button>
                        </HStack>
                      </Table.DataCell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Table>
          )}
        </VStack>
        {isLocal() && <Unntaksvurdering1112DevTools arenasaksnummer={arenasaksnummer} />}
      </VStack>
    </Kort>
  );
};
