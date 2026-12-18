'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type {
  AvklaringsbehovVurdering,
  SamordningGraderingInnhold,
  SamordningGraderingOppsummeringGrunnlag,
} from 'lib/types/vilkaarsoppsummering';
import { BodyLong, BodyShort, Heading, Label, Table, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { RelevantInformasjonSamordningGradering } from 'components/behandlinger/samordning/samordninggradering/RelevantInformasjonSamordningGradering';
import { beregnTidligsteVirkningstidspunkt } from 'components/behandlinger/samordning/samordninggradering/SamordningGradering';
import { useSak } from 'hooks/SakHook';
import { parse } from 'date-fns';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { formaterTilNok, storForbokstavOgMellomromForUnderstrek } from 'lib/utils/string';

const FolketrygdytelserTabell = ({ ytelser }: { ytelser: SamordningGraderingOppsummeringGrunnlag['ytelser'] }) => (
  <VStack gap="space-8">
    <Label size="small">Vedtak om folketrygdytelser</Label>
    <BodyLong size={'small'}>Vi har funnet følgende perioder som kan være relevante for AAP</BodyLong>
    <TableStyled>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Ytelse</Table.HeaderCell>
          <Table.HeaderCell>Periode</Table.HeaderCell>
          <Table.HeaderCell>Kilde</Table.HeaderCell>
          <Table.HeaderCell>Grad fra kilde</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {ytelser.length === 0 && (
          <Table.Row>
            <Table.DataCell colSpan={4}>Ingen andre ytelser funnet</Table.DataCell>
          </Table.Row>
        )}
        {ytelser.map((ytelse, index) => (
          <Table.Row key={ytelse.saksRef ?? index}>
            <Table.DataCell textSize="small">{ytelse.ytelseType}</Table.DataCell>
            <Table.DataCell textSize="small">
              {formaterDatoForFrontend(ytelse.periode.fom)} - {formaterDatoForFrontend(ytelse.periode.tom)}
            </Table.DataCell>
            <Table.DataCell textSize="small">{ytelse.kilde}</Table.DataCell>
            <Table.DataCell textSize="small">{ytelse.gradering} %</Table.DataCell>
          </Table.Row>
        ))}
      </Table.Body>
    </TableStyled>
  </VStack>
);

const SamordningGraderingDetaljer = ({
  innhold,
  grunnlag,
}: {
  innhold: SamordningGraderingInnhold;
  grunnlag?: SamordningGraderingOppsummeringGrunnlag;
}) => {
  const sak = useSak();
  const tidligsteVirkningstidspunkt = beregnTidligsteVirkningstidspunkt(
    innhold.ytelser.map((ytelse) => ({
      ytelseType: ytelse.ytelseType,
      gradering: ytelse.gradering ?? undefined,
      periode: { fom: formaterDatoForFrontend(ytelse.fom), tom: formaterDatoForFrontend(ytelse.tom) },
    })),
    parse(sak.sak.periode.fom, 'yyyy-MM-dd', new Date())
  );

  return (
    <VStack gap="space-24">
      {grunnlag && <RelevantInformasjonSamordningGradering grunnlag={grunnlag} />}
      <SpørsmålOgSvar
        spørsmål="Vurder vilkåret"
        svar={innhold.begrunnelse || 'Ingen begrunnelse på behandling funnet'}
      />
      {grunnlag && <FolketrygdytelserTabell ytelser={grunnlag.ytelser} />}
      <VStack gap="space-8">
        <Label size="small">Perioder med samordning</Label>
        <TableStyled>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Periode</Table.HeaderCell>
              <Table.HeaderCell>Ytelse</Table.HeaderCell>
              <Table.HeaderCell>Samordningsgrad (%)</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {innhold.ytelser.length === 0 && (
              <Table.Row>
                <Table.DataCell colSpan={3}>Ingen ytelser</Table.DataCell>
              </Table.Row>
            )}
            {innhold.ytelser.map((ytelse, index) => (
              <Table.Row key={`${ytelse.ytelseType}-${ytelse.fom}-${index}`}>
                <Table.DataCell textSize="small">
                  {formaterDatoForFrontend(ytelse.fom)} - {formaterDatoForFrontend(ytelse.tom)}
                </Table.DataCell>
                <Table.DataCell textSize="small">
                  {storForbokstavOgMellomromForUnderstrek(ytelse.ytelseType)}
                </Table.DataCell>
                <Table.DataCell textSize="small">{ytelse.gradering ?? formaterTilNok(ytelse.kronesum)}</Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </TableStyled>
      </VStack>
      {tidligsteVirkningstidspunkt && (
        <Alert variant="info">
          <Heading size="small" level="3">
            Tidligste virkningstidspunkt etter samordning er <strong>{tidligsteVirkningstidspunkt}</strong>
          </Heading>
          <BodyShort size="small">
            Kelvin oppretter automatisk revurdering hvis det kommer vedtak om folketrygdytelse som går utover denne
            perioden, eller hvis graden i vedtaket endres.
          </BodyShort>
        </Alert>
      )}
    </VStack>
  );
};

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const SamordningGraderingOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'SamordningGraderingInnhold' ? (
        <SamordningGraderingDetaljer innhold={innhold} grunnlag={avklaringsbehovVurdering.samordningGrunnlag} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
