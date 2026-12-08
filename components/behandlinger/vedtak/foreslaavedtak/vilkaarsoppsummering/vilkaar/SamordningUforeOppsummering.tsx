'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { Label, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { SamordningUføreInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

const SamordningUføreDetaljer = ({ innhold }: { innhold: SamordningUføreInnhold }) => (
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

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const SamordningUføreOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'SamordningUføreInnhold' ? (
        <SamordningUføreDetaljer innhold={periode.innhold} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'SamordningUføreInnhold' ? (
              <SamordningUføreDetaljer innhold={tidligere.innhold} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
