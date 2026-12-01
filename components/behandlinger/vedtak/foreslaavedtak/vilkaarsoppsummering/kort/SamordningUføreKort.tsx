'use client';

import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { SamordningUføreInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

/** Begrunnelse, og tabell når saksbehandler har lagt inn perioder. */
const SamordningUføreVisning = ({ innhold }: { innhold: SamordningUføreInnhold }) => (
  <VStack gap="space-16">
    <SpørsmålOgSvar
      spørsmål="Vurder uføregraden som skal samordnes med AAP"
      svar={innhold.begrunnelse || 'Ingen begrunnelse på behandling funnet'}
    />
    {innhold.perioder.length > 0 && (
      <VStack gap="space-8">
        <Label size="small">Uføregrad til samordning</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Virkningstidspunkt</Table.HeaderCell>
              <Table.HeaderCell>Uføregrad til samordning (%)</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.perioder.map((periode, index) => (
              <Table.Row key={`${periode.virkningstidspunkt}-${index}`}>
                <Table.DataCell textSize="small">{formaterDatoForFrontend(periode.virkningstidspunkt)}</Table.DataCell>
                <Table.DataCell textSize="small">{periode.uføregrad}</Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </TableStyled>
      </VStack>
    )}
  </VStack>
);

/** Samordning uføre. */
export const SamordningUføreKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'SamordningUføreInnhold' ? <SamordningUføreVisning innhold={innhold} /> : null
    }
  />
);
