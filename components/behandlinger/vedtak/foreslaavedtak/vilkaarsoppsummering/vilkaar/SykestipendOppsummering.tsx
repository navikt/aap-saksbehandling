'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { SykestipendInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

const SykestipendDetaljer = ({ innhold }: { innhold: SykestipendInnhold }) => (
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

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const SykestipendOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'SykestipendInnhold' ? (
        <SykestipendDetaljer innhold={periode.innhold} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'SykestipendInnhold' ? (
              <SykestipendDetaljer innhold={tidligere.innhold} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
