'use client';

import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { BarnepensjonInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoMedMånedOgÅr } from 'lib/utils/date';
import { formaterTilNok } from 'lib/utils/string';
import { beregnDagsats } from 'components/behandlinger/samordning/barnepensjon/BarnepensjonTabell';

/** Begrunnelse, og tabell når saksbehandler har lagt inn perioder. */
const BarnepensjonVisning = ({ innhold }: { innhold: BarnepensjonInnhold }) => (
  <VStack gap="space-16">
    <SpørsmålOgSvar
      spørsmål="Vurder samordning med barnepensjon"
      svar={innhold.begrunnelse || 'Ingen begrunnelse på behandling funnet'}
    />
    {innhold.perioder.length > 0 && (
      <VStack gap="space-8">
        <Label size="small">Perioder med samordning av barnepensjon</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Ytelse</Table.HeaderCell>
              <Table.HeaderCell>Periode</Table.HeaderCell>
              <Table.HeaderCell>Månedsytelse</Table.HeaderCell>
              <Table.HeaderCell>Dagsats</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.perioder.map((periode, index) => (
              <Table.Row key={`${periode.fom}-${index}`}>
                <Table.DataCell textSize="small">Barnepensjon</Table.DataCell>
                <Table.DataCell textSize="small">
                  {formaterDatoMedMånedOgÅr(periode.fom)} - {periode.tom ? formaterDatoMedMånedOgÅr(periode.tom) : ''}
                </Table.DataCell>
                <Table.DataCell textSize="small">{formaterTilNok(periode.månedsbeløp)}</Table.DataCell>
                <Table.DataCell textSize="small">{beregnDagsats(String(periode.månedsbeløp))}</Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </TableStyled>
      </VStack>
    )}
  </VStack>
);

/** Samordning barnepensjon. */
export const SamordningBarnepensjonKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'BarnepensjonInnhold' ? <BarnepensjonVisning innhold={innhold} /> : null
    }
  />
);
