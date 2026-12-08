'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { BarnepensjonInnhold } from 'lib/types/vilkaarsoppsummering';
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
  kort: AvklaringsbehovVurdering;
}

export const BarnepensjonOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'BarnepensjonInnhold' ? (
        <BarnepensjonDetaljer innhold={periode.innhold} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'BarnepensjonInnhold' ? (
              <BarnepensjonDetaljer innhold={tidligere.innhold} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
