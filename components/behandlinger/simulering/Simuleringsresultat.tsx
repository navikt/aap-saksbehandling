'use client';

import { BodyShort, Box, HStack, InfoCard, Label, Table, VStack } from '@navikt/ds-react';
import { VilkårsKort } from 'components/vilkaarskort/Vilkårskort';
import { SimuleringGrunnlag, Simuleringsperiode, Postering } from 'lib/types/types';
import { Dato } from 'lib/types/Dato';

import styles from './Simuleringsresultat.module.css';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { formaterTilNok } from 'lib/utils/string';

const Posteringsrad = ({ posteringer }: { posteringer: Postering[] }) => {
  return (
    <Table>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Periode</Table.HeaderCell>
          <Table.HeaderCell>Beløp</Table.HeaderCell>
          <Table.HeaderCell>Klassekode</Table.HeaderCell>
          <Table.HeaderCell>Type</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {posteringer.map((postering) => (
          <Table.Row key={postering.type + '::' + postering.fom}>
            <Table.DataCell>
              {new Dato(postering.fom).formaterForFrontend()} - {new Dato(postering.tom).formaterForFrontend()}
            </Table.DataCell>
            <Table.DataCell>{formaterTilNok(postering.beløp)}</Table.DataCell>
            <Table.DataCell>{postering.klassekode}</Table.DataCell>
            <Table.DataCell>{postering.type}</Table.DataCell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
};

const SimulertRad = ({ simulertPeriode }: { simulertPeriode: Simuleringsperiode }) => {
  return (
    <>
      {simulertPeriode.utbetalinger.map((utbetaling, index) => {
        const differanse = utbetaling.nyttBeløp - utbetaling.tidligereUtbetalt;
        return (
          <Table.ExpandableRow
            key={index}
            className={differanse > 0 ? styles.groenn : differanse < 0 ? styles.roed : undefined}
            content={<Posteringsrad posteringer={utbetaling.posteringer} />}
          >
            <Table.DataCell>
              {index > 0
                ? ''
                : `${new Dato(simulertPeriode.fom).formaterForFrontend()} - ${new Dato(simulertPeriode.tom).formaterForFrontend()}`}
            </Table.DataCell>
            <Table.DataCell align="right">{formaterTilNok(utbetaling.tidligereUtbetalt)}</Table.DataCell>
            <Table.DataCell align="right">{formaterTilNok(utbetaling.nyttBeløp)}</Table.DataCell>
            <Table.DataCell align="right">{formaterTilNok(differanse)}</Table.DataCell>
            <Table.DataCell align="right">{utbetaling.utbetalesTil}</Table.DataCell>
          </Table.ExpandableRow>
        );
      })}
    </>
  );
};

interface Props {
  grunnlag: SimuleringGrunnlag;
}

export const Simuleringsresultat = ({ grunnlag }: Props) => {
  const tilUtbetaling = grunnlag.perioder
    .flatMap((periode) => periode.utbetalinger)
    .reduce(
      (sum, utbetaling) => {
        const differanse = utbetaling.nyttBeløp - utbetaling.tidligereUtbetalt;

        return {
          ut: sum.ut + Math.max(differanse, 0),
          tilbake: sum.tilbake + Math.min(differanse, 0),
        };
      },
      { ut: 0, tilbake: 0 }
    );

  if (grunnlag.feilStatus) {
    if (grunnlag.feilStatus === 'OK_UTEN_ENDRING') {
      return (
        <InfoCard data-color="info">
          <InfoCard.Header>
            <InfoCard.Title>Ingen endring</InfoCard.Title>
          </InfoCard.Header>
          <InfoCard.Content>{grunnlag.feilmelding}</InfoCard.Content>
        </InfoCard>
      );
    } else {
      return (
        <InfoCard data-color="warning">
          <InfoCard.Header>
            <InfoCard.Title>Noe gikk galt</InfoCard.Title>
          </InfoCard.Header>
          <InfoCard.Content>{grunnlag.feilmelding}</InfoCard.Content>
        </InfoCard>
      );
    }
  }

  return (
    <VilkårsKort heading="Grunnlag for utbetaling" steg="FORESLÅ_VEDTAK" aktivMarkering>
      <VStack gap={'space-16'}>
        {grunnlag.perioder.length === 0 && (
          <Box margin={'space-16'}>
            <Label as="p" size="medium">
              Brukeren har ikke sendt inn meldekort. Brukeren må levere meldekort for å få utbetaling.
            </Label>
          </Box>
        )}
        {grunnlag.perioder.length > 0 && (
          <VStack gap={'space-16'}>
            <Label as="p" size="medium">
              Behandlingen medfører følgende økonomisk konsekvens for brukeren.
            </Label>
            <TableStyled>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell />
                  <Table.HeaderCell>For periode</Table.HeaderCell>
                  <Table.HeaderCell>Opprinnelig grunnlag for utbetaling</Table.HeaderCell>
                  <Table.HeaderCell>Nytt grunnlag for utbetaling</Table.HeaderCell>
                  <Table.HeaderCell>Differanse</Table.HeaderCell>
                  <Table.HeaderCell>Utbetales til</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {grunnlag.perioder.map((periode, index) => (
                  <SimulertRad key={index} simulertPeriode={periode} />
                ))}
              </Table.Body>
            </TableStyled>
          </VStack>
        )}
        <VStack gap={'space-8'}>
          <HStack gap={'space-8'}>
            <BodyShort className={styles.tilUtbetaling}>Sum til utbetaling: </BodyShort>
            <BodyShort weight={'semibold'}>{formaterTilNok(tilUtbetaling.ut)}</BodyShort>
          </HStack>
          <HStack gap={'space-8'}>
            <BodyShort className={styles.feilutbetalt}>Sum feilutbetalt AAP: </BodyShort>
            <BodyShort weight={'semibold'}>{formaterTilNok(tilUtbetaling.tilbake)}</BodyShort>
          </HStack>
        </VStack>
      </VStack>
    </VilkårsKort>
  );
};
