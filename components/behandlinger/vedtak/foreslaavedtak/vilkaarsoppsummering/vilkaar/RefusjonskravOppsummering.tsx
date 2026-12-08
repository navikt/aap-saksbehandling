'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { BodyShort, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { RefusjonskravInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterPeriode } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

const RefusjonskravDetaljer = ({ innhold }: { innhold: RefusjonskravInnhold }) => (
  <VStack gap="space-16">
    {innhold.ytelser.length > 0 && (
      <VStack gap="space-8">
        <VStack gap="space-4">
          <BodyShort weight="semibold">
            Vi har funnet perioder der brukeren kan ha mottatt tjenestepensjonsordning
          </BodyShort>
          <BodyShort>Disse kan føre til refusjonskrav på etterbetaling.</BodyShort>
        </VStack>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell scope="col">Periode</Table.HeaderCell>
              <Table.HeaderCell scope="col">Ordning</Table.HeaderCell>
              <Table.HeaderCell scope="col">Ytelse</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.ytelser.map((ytelse, index) => (
              <Table.Row key={`${ytelse.ordning}-${ytelse.fom}-${index}`}>
                <Table.DataCell textSize="small">{formaterPeriode(ytelse.fom, ytelse.tom ?? undefined)}</Table.DataCell>
                <Table.DataCell textSize="small">{ytelse.ordning}</Table.DataCell>
                <Table.DataCell textSize="small">{ytelse.ytelse}</Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </TableStyled>
      </VStack>
    )}
    <SpørsmålOgSvar
      spørsmål="Vurder om etterbetaling for perioden skal holdes igjen i påvente av refusjonskrav."
      svar={innhold.begrunnelse}
    />
    <SpørsmålOgSvar
      spørsmål="Skal etterbetaling holdes igjen for perioden?"
      svar={getJaNeiEllerIkkeBesvart(innhold.skalEtterbetalingHoldesIgjen)}
    />
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const RefusjonskravOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'RefusjonskravInnhold' ? (
        <RefusjonskravDetaljer innhold={periode.innhold} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'RefusjonskravInnhold' ? (
              <RefusjonskravDetaljer innhold={tidligere.innhold} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
