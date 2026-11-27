'use client';

import { Heading, Table, Tag, VStack } from '@navikt/ds-react';
import { UtenlandsoppholdResponse } from 'lib/types/types';
import { getLandNavn } from 'lib/utils/countries';

import {
  antallDager,
  tilPeriodeFraBackend,
  visPeriode,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';

type Props = {
  godkjente: UtenlandsoppholdResponse[];
  underkjente: UtenlandsoppholdResponse[];
};

export const VedtatteUtenlandsopphold = ({ godkjente, underkjente }: Props) => {
  const rader = [
    ...godkjente.map((opphold) => ({ opphold, godkjent: true })),
    ...underkjente.map((opphold) => ({ opphold, godkjent: false })),
  ].sort((a, b) => a.opphold.fom.localeCompare(b.opphold.fom));

  if (rader.length === 0) {
    return null;
  }

  return (
    <VStack gap="space-8">
      <Heading level="3" size="xsmall">
        Tidligere vurderte opphold
      </Heading>
      <Table size="small">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell scope="col">Land</Table.HeaderCell>
            <Table.HeaderCell scope="col">Periode</Table.HeaderCell>
            <Table.HeaderCell scope="col">Dager</Table.HeaderCell>
            <Table.HeaderCell scope="col">Resultat</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rader.map(({ opphold, godkjent }) => {
            const periode = tilPeriodeFraBackend(opphold);
            return (
              <Table.Row key={`${opphold.fom}-${opphold.land}`}>
                <Table.DataCell>{getLandNavn(opphold.land)?.label ?? opphold.land}</Table.DataCell>
                <Table.DataCell>{visPeriode(periode)}</Table.DataCell>
                <Table.DataCell>{antallDager(periode)}</Table.DataCell>
                <Table.DataCell>
                  <Tag size="xsmall" variant="moderate" data-color={godkjent ? 'success' : 'danger'}>
                    {godkjent ? 'Godkjent' : 'Ikke godkjent'}
                  </Tag>
                </Table.DataCell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table>
    </VStack>
  );
};
