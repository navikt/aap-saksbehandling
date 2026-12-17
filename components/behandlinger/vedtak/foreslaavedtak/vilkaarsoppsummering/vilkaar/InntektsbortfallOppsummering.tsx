'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, InntektsbortfallInnhold } from 'lib/types/vilkaarsoppsummering';
import { Table, VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';
import { formaterTilG } from 'lib/utils/string';
import { AvslåttOppfylltIkon } from 'components/behandlinger/grunnlag/inntektsbortfall/AvslåttOppfylltIkon';
import styles from 'components/behandlinger/grunnlag/inntektsbortfall/Inntektsbortfall.module.css';
import { TableStyled } from 'components/tablestyled/TableStyled';

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const InntektsbortfallOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'InntektsbortfallInnhold' ? (
        <InntektsbortfallDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);

interface DetaljerProps {
  innhold: InntektsbortfallInnhold;
}

const InntektsbortfallDetaljer = ({ innhold }: DetaljerProps) => (
  <VStack gap="space-20">
    {innhold.grunnlag && <GrunnlagTabell grunnlag={innhold.grunnlag} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Har brukeren rett til uttak av hel alderspensjon etter kapittel 19 og 20?"
      svar={getJaNeiEllerIkkeBesvart(innhold.rettTilUttak)}
    />
  </VStack>
);

interface GrunnlagTabellProps {
  grunnlag: NonNullable<InntektsbortfallInnhold['grunnlag']>;
}

const GrunnlagTabell = ({ grunnlag }: GrunnlagTabellProps) => (
  <TableStyled>
    <Table.Header>
      <Table.Row>
        <Table.HeaderCell scope="col">Beskrivelse</Table.HeaderCell>
        <Table.HeaderCell scope="col">Verdi</Table.HeaderCell>
        <Table.HeaderCell scope="col">Vurdering</Table.HeaderCell>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      <Table.Row>
        <Table.DataCell textSize="small">Under 62 år ved søknadstidspunkt</Table.DataCell>
        <Table.DataCell textSize="small">{grunnlag.alder} år</Table.DataCell>
        <Table.DataCell textSize="small">
          <div className={styles.utfall}>
            <AvslåttOppfylltIkon verdi={!grunnlag.under62ÅrVedSøknadstidspunkt} />
            {grunnlag.under62ÅrVedSøknadstidspunkt ? 'Under 62 år' : 'Over 62 år'}
          </div>
        </Table.DataCell>
      </Table.Row>
      <Table.Row>
        <Table.DataCell textSize="small">Inntekt siste 3 år over 3 G</Table.DataCell>
        <Table.DataCell textSize="small">
          {formaterTilG(grunnlag.inntektSiste3ÅrGverdi, { antallDesimaler: 2 })}
        </Table.DataCell>
        <Table.DataCell textSize="small">
          <div className={styles.utfall}>
            <AvslåttOppfylltIkon verdi={!grunnlag.inntektSiste3ÅrOver3G} />
            {grunnlag.inntektSiste3ÅrOver3G ? 'Inntekt er over 3 G' : 'Inntekt er under 3 G'}
          </div>
        </Table.DataCell>
      </Table.Row>
      <Table.Row>
        <Table.DataCell textSize="small">Inntekt siste år over 1 G</Table.DataCell>
        <Table.DataCell textSize="small">
          {formaterTilG(grunnlag.inntektSisteÅrGverdi, { antallDesimaler: 2 })}
        </Table.DataCell>
        <Table.DataCell textSize="small">
          <div className={styles.utfall}>
            <AvslåttOppfylltIkon verdi={!grunnlag.inntektSisteÅrOver1G} />
            {grunnlag.inntektSisteÅrOver1G ? 'Inntekt er over 1 G' : 'Inntekt er under 1 G'}
          </div>
        </Table.DataCell>
      </Table.Row>
    </Table.Body>
  </TableStyled>
);
