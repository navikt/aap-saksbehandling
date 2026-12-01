'use client';

import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { SykestipendInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

/** Begrunnelse, og tabell med perioder når saksbehandler har lagt inn noen. */
const SykestipendVisning = ({ innhold }: { innhold: SykestipendInnhold }) => (
  <VStack gap="space-16">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren har rett til sykestipend"
      svar={innhold.begrunnelse || 'Ingen begrunnelse på behandling funnet'}
    />
    {innhold.perioder.length > 0 && (
      <VStack gap="space-8">
        <Label size="small">Perioder med sykestipend</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Ytelse</Table.HeaderCell>
              <Table.HeaderCell>Periode</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.perioder.map((periode, index) => (
              <Table.Row key={`${periode.fom}-${index}`}>
                <Table.DataCell textSize="small">Sykestipend inkludert karanteneperiode</Table.DataCell>
                <Table.DataCell textSize="small">
                  {formaterDatoForFrontend(periode.fom)} - {formaterDatoForFrontend(periode.tom)}
                </Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </TableStyled>
      </VStack>
    )}
  </VStack>
);

/** Samordning sykestipend. */
export const SamordningSykestipendKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'SykestipendInnhold' ? <SykestipendVisning innhold={innhold} /> : null
    }
  />
);
