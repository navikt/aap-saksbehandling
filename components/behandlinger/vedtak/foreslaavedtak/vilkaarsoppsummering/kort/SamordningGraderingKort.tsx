'use client';

import { BodyLong, BodyShort, Heading, Label, Table, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { RelevantInformasjonSamordningGradering } from 'components/behandlinger/samordning/samordninggradering/RelevantInformasjonSamordningGradering';
import { beregnTidligsteVirkningstidspunkt } from 'components/behandlinger/samordning/samordninggradering/SamordningGradering';
import { useSak } from 'hooks/SakHook';
import type { SamordningGraderingGrunnlag } from 'lib/types/types';
import { parse } from 'date-fns';
import { TableStyled } from 'components/tablestyled/TableStyled';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { SamordningGraderingInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { formaterTilNok, storForbokstavOgMellomromForUnderstrek } from 'lib/utils/string';

/** Skrivebeskyttet variant av tabellen med vedtak om folketrygdytelser fra vurderingssteget. */
const FolketrygdytelserTabell = ({ ytelser }: { ytelser: SamordningGraderingGrunnlag['ytelser'] }) => (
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

/** Samme innhold som i vurderingssteget, men uten skjema, kopieringsknapper og veiledning. */
const SamordningGraderingVisning = ({
  innhold,
  grunnlag,
}: {
  innhold: SamordningGraderingInnhold;
  grunnlag?: SamordningGraderingGrunnlag;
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
                <Table.DataCell textSize="small">
                  {ytelse.gradering != null ? ytelse.gradering : formaterTilNok(ytelse.kronesum)}
                </Table.DataCell>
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

export const SamordningGraderingKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'SamordningGraderingInnhold' ? (
        <SamordningGraderingVisning innhold={innhold} grunnlag={props.samordningGrunnlag} />
      ) : null
    }
  />
);
