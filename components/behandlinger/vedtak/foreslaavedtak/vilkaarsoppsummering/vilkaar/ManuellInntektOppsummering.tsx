'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, ManuellInntektInnhold } from 'lib/types/vilkaarsoppsummering';
import { Label, Table, VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { formaterTilNok } from 'lib/utils/string';

interface DetaljerProps {
  innhold: ManuellInntektInnhold;
}

const ManuellInntektDetaljer = ({ innhold }: DetaljerProps) => {
  const ferdigLignetPGI = innhold.ferdigLignetPGI ?? 0;
  const eøsBeløp = innhold.eøsBeløp ?? 0;
  // Ferdig lignet PGI fra registeret vinner over manuelt fastsatt inntekt. EØS-inntekt legges til uansett.
  const totalt = (ferdigLignetPGI > 0 ? ferdigLignetPGI : (innhold.beløp ?? 0)) + eøsBeløp;

  return (
    <VStack gap="space-20">
      <SpørsmålOgSvar spørsmål="Begrunnelse for endret arbeidsinntekt" svar={innhold.begrunnelse} />
      <VStack gap="space-8">
        <Label size="small">Hvilke år skal inntekt overstyres?</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell textSize="small">År</Table.HeaderCell>
              <Table.HeaderCell textSize="small">Ferdig lignet PGI</Table.HeaderCell>
              <Table.HeaderCell textSize="small">Beregnet PGI</Table.HeaderCell>
              <Table.HeaderCell textSize="small">EØS-beregnet inntekt</Table.HeaderCell>
              <Table.HeaderCell textSize="small">Totalt</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row>
              <Table.DataCell textSize="small">{innhold.år}</Table.DataCell>
              <Table.DataCell textSize="small">
                {innhold.ferdigLignetPGI ? formaterTilNok(innhold.ferdigLignetPGI) : '-'}
              </Table.DataCell>
              <Table.DataCell textSize="small">{innhold.beløp ? formaterTilNok(innhold.beløp) : '-'}</Table.DataCell>
              <Table.DataCell textSize="small">
                {innhold.eøsBeløp ? formaterTilNok(innhold.eøsBeløp) : '-'}
              </Table.DataCell>
              <Table.DataCell textSize="small">{formaterTilNok(totalt)}</Table.DataCell>
            </Table.Row>
          </Table.Body>
        </TableStyled>
      </VStack>
    </VStack>
  );
};

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const ManuellInntektOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'ManuellInntektInnhold' ? (
        <ManuellInntektDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
