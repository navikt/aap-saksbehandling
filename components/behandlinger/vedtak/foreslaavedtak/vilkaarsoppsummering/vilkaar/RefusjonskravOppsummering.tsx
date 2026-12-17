'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, RefusjonskravInnhold } from 'lib/types/vilkaarsoppsummering';
import { BodyShort, Table, VStack } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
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
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const RefusjonskravOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    // Vurderingen gjelder hele behandlingen, så perioden vises ikke. Tidligere vurderinger beholdes.
    perioder={avklaringsbehovVurdering.vurderinger.map((vurdering) => ({
      ...vurdering,
      fom: null,
      tom: null,
    }))}
    visInnhold={(innhold) =>
      innhold.type === 'RefusjonskravInnhold' ? (
        <RefusjonskravDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
