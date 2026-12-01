'use client';

import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { AndreStatligeYtelserInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { storForbokstavOgMellomromForUnderstrek } from 'lib/utils/string';

/** Begrunnelse, og tabell med ytelser og perioder når saksbehandler har lagt inn noen. */
const AndreStatligeYtelserVisning = ({ innhold }: { innhold: AndreStatligeYtelserInnhold }) => (
  <VStack gap="space-16">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren har andre statlige ytelser som kan gi fradrag fra AAP etterbetaling."
      svar={innhold.begrunnelse || 'Ingen begrunnelse på behandling funnet'}
    />
    {innhold.perioder.length > 0 && (
      <VStack gap="space-8">
        <Label size="small">Ytelser og perioder for utbetaling</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Ytelse</Table.HeaderCell>
              <Table.HeaderCell>Periode</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.perioder.map((periode, index) => (
              <Table.Row key={`${periode.ytelse}-${periode.fom}-${index}`}>
                <Table.DataCell textSize="small">
                  {storForbokstavOgMellomromForUnderstrek(periode.ytelse)}
                </Table.DataCell>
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

/** Samordning andre statlige ytelser. */
export const SamordningAndreStatligeYtelserKort = (props: KortProps) => (
  <KortRamme
    {...props}
    tittel="Fradrag ved andre statlige ytelser"
    visInnhold={({ innhold }) =>
      innhold.type === 'AndreStatligeYtelserInnhold' ? <AndreStatligeYtelserVisning innhold={innhold} /> : null
    }
  />
);
