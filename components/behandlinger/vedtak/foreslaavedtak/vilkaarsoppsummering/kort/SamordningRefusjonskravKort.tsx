'use client';

import { BodyShort, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { RefusjonskravInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterPeriode } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

/** Tabell over tjenestepensjonsytelser, begrunnelsen og valget om å holde igjen etterbetaling. */
const RefusjonskravVisning = ({ innhold }: { innhold: RefusjonskravInnhold }) => (
  <VStack gap="space-16">
    {innhold.ytelser.length > 0 && (
      <VStack gap="space-8">
        <VStack gap="space-4">
          <BodyShort weight="semibold">
            Vi har funnet perioder der brukeren kan ha mottatt tjenestepensjonsordning
          </BodyShort>
          <BodyShort>Disse kan føre til refusjonskrav på etterbetaling.</BodyShort>
        </VStack>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell scope="col">Periode</Table.HeaderCell>
              <Table.HeaderCell scope="col">Ordning</Table.HeaderCell>
              <Table.HeaderCell scope="col">Ytelse</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.ytelser.map((ytelse, index) => (
              <Table.Row key={`${ytelse.ordning}-${ytelse.fom}-${index}`}>
                <Table.DataCell textSize="small">{formaterPeriode(ytelse.fom, ytelse.tom ?? undefined)}</Table.DataCell>
                <Table.DataCell textSize="small">{ytelse.ordning}</Table.DataCell>
                <Table.DataCell textSize="small">{ytelse.ytelse}</Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </TableStyled>
      </VStack>
    )}
    <SpørsmålOgSvar
      spørsmål="Vurder om etterbetaling for perioden skal holdes igjen i påvente av refusjonskrav."
      svar={innhold.begrunnelse}
    />
    <SpørsmålOgSvar
      spørsmål="Skal etterbetaling holdes igjen for perioden?"
      svar={getJaNeiEllerIkkeBesvart(innhold.skalEtterbetalingHoldesIgjen)}
    />
  </VStack>
);

/** Samordning refusjonskrav tjenestepensjon. */
export const SamordningRefusjonskravKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'RefusjonskravInnhold' ? <RefusjonskravVisning innhold={innhold} /> : null
    }
  />
);
