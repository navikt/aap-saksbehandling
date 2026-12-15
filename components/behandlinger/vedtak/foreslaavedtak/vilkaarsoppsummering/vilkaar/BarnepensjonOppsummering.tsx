'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, BarnepensjonInnhold } from 'lib/types/vilkaarsoppsummering';
import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterDatoMedMånedOgÅr } from 'lib/utils/date';
import { formaterTilNok } from 'lib/utils/string';
import { beregnDagsats } from 'components/behandlinger/samordning/barnepensjon/BarnepensjonTabell';

const BarnepensjonDetaljer = ({ innhold }: { innhold: BarnepensjonInnhold }) => (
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

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const BarnepensjonOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'BarnepensjonInnhold' ? (
        <BarnepensjonDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
