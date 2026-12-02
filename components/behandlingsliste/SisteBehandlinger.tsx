'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { Button, InlineMessage, Loader, Table, VStack } from '@navikt/ds-react';
import { clientHentSisteBehandlinger } from 'lib/clientApi';
import { isError, isSuccess } from 'lib/utils/api';
import {
  formaterBehandlingsstatusTilTekst,
  formaterStegTilTekst,
  formatterÅrsakTilOpprettelseTilTekst,
} from 'lib/utils/behandling';
import { formaterDatoMedTidspunktForFrontend } from 'lib/utils/date';
import { mapTypeBehandlingTilTekst } from 'lib/utils/oversettelser';
import { EyeIcon } from '@navikt/aksel-icons';

const STANDARD_ANTALL = 30;

export const SisteBehandlinger = () => {
  const { data, isLoading } = useSWR(`api/behandling/siste/${STANDARD_ANTALL}`, () =>
    clientHentSisteBehandlinger(STANDARD_ANTALL)
  );

  return (
    <>
      <VStack gap="space-16">
        {isLoading && <Loader size="medium" title="Henter behandlinger" />}

        {isError(data) && (
          <InlineMessage status="error" role="alert">
            Kunne ikke hente behandlinger: {data.apiException.message}
          </InlineMessage>
        )}

        {isSuccess(data) &&
          (!data.data?.length ? (
            <InlineMessage status="info" role="status">
              Fant ingen behandlinger
            </InlineMessage>
          ) : (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell scope="col">Saksnummer</Table.HeaderCell>
                  <Table.HeaderCell scope="col">Type</Table.HeaderCell>
                  <Table.HeaderCell scope="col">Status</Table.HeaderCell>
                  <Table.HeaderCell scope="col">Aktivt steg</Table.HeaderCell>
                  <Table.HeaderCell scope="col">Årsak til opprettelse</Table.HeaderCell>
                  <Table.HeaderCell scope="col">Opprettet</Table.HeaderCell>
                  <Table.HeaderCell scope="col" />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {data.data.map((behandling) => (
                  <Table.Row key={behandling.referanse}>
                    <Table.DataCell>
                      <Link href={`/saksbehandling/sak/${encodeURIComponent(behandling.saksnummer)}`} prefetch={false}>
                        {behandling.saksnummer}
                      </Link>
                    </Table.DataCell>
                    <Table.DataCell>{mapTypeBehandlingTilTekst(behandling.type)}</Table.DataCell>
                    <Table.DataCell>{formaterBehandlingsstatusTilTekst(behandling.status)}</Table.DataCell>
                    <Table.DataCell>{formaterStegTilTekst(behandling.aktivtSteg)}</Table.DataCell>
                    <Table.DataCell>
                      {behandling.årsakTilOpprettelse
                        ? formatterÅrsakTilOpprettelseTilTekst(behandling.årsakTilOpprettelse)
                        : 'Ikke oppgitt'}
                    </Table.DataCell>
                    <Table.DataCell>{formaterDatoMedTidspunktForFrontend(behandling.opprettet)}</Table.DataCell>
                    <Table.DataCell align="right">
                      <Button
                        as={Link}
                        size="small"
                        variant={behandling.status === 'AVSLUTTET' ? 'secondary' : 'primary'}
                        title={`Åpner siste behandling for sak ${behandling.saksnummer}`}
                        href={`/saksbehandling/sak/${encodeURIComponent(behandling.saksnummer)}/${encodeURIComponent(behandling.referanse)}`}
                        icon={behandling.status === 'AVSLUTTET' ? <EyeIcon /> : null}
                        prefetch={false}
                      >
                        {behandling.status === 'AVSLUTTET' ? 'Åpne' : 'Behandle'}
                      </Button>
                    </Table.DataCell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          ))}
      </VStack>
    </>
  );
};
