'use client';

import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { SamordningArbeidsgiverInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

/** Begrunnelse, og tabell når saksbehandler har lagt inn perioder. */
const SamordningArbeidsgiverVisning = ({ innhold }: { innhold: SamordningArbeidsgiverInnhold }) => (
  <VStack gap="space-16">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren skal ha 100% reduksjon av AAP i en periode som følge av ytelse fra arbeidsgiver"
      svar={innhold.begrunnelse || 'Ingen begrunnelse på behandling funnet'}
    />
    {innhold.perioder.length > 0 && (
      <VStack gap="space-8">
        <Label size="small">Perioder med reduksjon som følge av ytelse fra arbeidsgiver</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Reduksjon fra dato</Table.HeaderCell>
              <Table.HeaderCell>Til og med</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.perioder.map((periode, index) => (
              <Table.Row key={`${periode.fom}-${index}`}>
                <Table.DataCell textSize="small">{formaterDatoForFrontend(periode.fom)}</Table.DataCell>
                <Table.DataCell textSize="small">{formaterDatoForFrontend(periode.tom)}</Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </TableStyled>
      </VStack>
    )}
  </VStack>
);

/** Samordning arbeidsgiver. */
export const SamordningArbeidsgiverKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'SamordningArbeidsgiverInnhold' ? <SamordningArbeidsgiverVisning innhold={innhold} /> : null
    }
  />
);
