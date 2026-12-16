import { BodyShort, Heading, HStack, Table, Tag, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { Spinner } from 'components/felles/Spinner';
import { Kort } from 'components/kort/Kort';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { clientHentBrevForSak } from 'lib/clientApi';
import { ForenkletBrevbestillingResponse } from 'lib/types/types';
import { isError } from 'lib/utils/api';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { capitalize } from 'lodash';
import { ReactNode } from 'react';
import useSWR from 'swr';

export function BrevOversikt({ saksnummer }: { saksnummer: string }) {
  const { data: result, isLoading } = useSWR(`/saksbehandling/api/sak/${encodeURIComponent(saksnummer)}/brev`, () =>
    clientHentBrevForSak(saksnummer)
  );

  if (isLoading) {
    return <Spinner label="Henter brev" />;
  }
  if (isError(result)) {
    return (
      <Alert variant="error" role="alert">
        {result.apiException?.message}
      </Alert>
    );
  }

  return (
    <VStack gap="space-32">
      <Heading size="large">Brevoversikt</Heading>
      {!result?.data?.length ? (
        <BodyShort role="status">Ingen brev funnet</BodyShort>
      ) : (
        <Kort background="default" padding="space-0">
          <HStack>
            <TableStyled size="small" aria-label="Brev på saken">
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell scope="col" textSize="small">
                    Brevtype
                  </Table.HeaderCell>
                  <Table.HeaderCell scope="col" textSize="small">
                    Opprettet
                  </Table.HeaderCell>
                  <Table.HeaderCell scope="col" textSize="small">
                    Status
                  </Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {result?.data?.map((brev) => (
                  <Table.Row key={brev.referanse}>
                    <Table.DataCell textSize="small">{capitalize(brev.brevtype)}</Table.DataCell>
                    <Table.DataCell textSize="small">{formaterDatoForFrontend(brev.opprettet)}</Table.DataCell>
                    <Table.DataCell textSize="small">{formaterStatus(brev.status)}</Table.DataCell>
                  </Table.Row>
                ))}
              </Table.Body>
            </TableStyled>
          </HStack>
        </Kort>
      )}
    </VStack>
  );
}

function formaterStatus(status: ForenkletBrevbestillingResponse['status']): ReactNode {
  switch (status) {
    case 'FERDIGSTILT':
      return (
        <Tag size="small" variant="success">
          Ferdigstilt
        </Tag>
      );
    case 'UNDER_ARBEID':
      return (
        <Tag size="small" variant="info">
          Under arbeid
        </Tag>
      );
    case 'AVBRUTT':
      return (
        <Tag size="small" variant="error">
          Avbrutt
        </Tag>
      );
    default:
      return (
        <Tag size="small" variant="neutral">
          {status}
        </Tag>
      );
  }
}
