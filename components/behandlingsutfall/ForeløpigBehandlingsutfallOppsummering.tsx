import { ForeløpigBehandlingsutfall } from 'lib/types/types';
import { HStack, Table } from '@navikt/ds-react';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { CheckmarkCircleIcon, QuestionmarkCircleIcon, XMarkOctagonIcon } from '@navikt/aksel-icons';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/foreslåvedtaktabell/ForeslåVedtakTabell.module.css';
import ownStyles from './ForelopigBehandlingsutfallOppsummering.module.css';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { mapRettighetsTypeTilTekst } from 'lib/utils/rettighetstype';

export const ForeløpigBehandlingsutfallOppsummering = ({
  foreløpigBehandlingsutfall,
}: {
  foreløpigBehandlingsutfall: ForeløpigBehandlingsutfall;
}) => {
  return (
    <TableStyled>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Foreløpig resultat</Table.HeaderCell>
          <Table.HeaderCell>Periode</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {foreløpigBehandlingsutfall.tidligereVurderinger.length === 0 ? (
          <Table.Row>
            <Table.DataCell>
              <HStack gap={'space-8'} align={'center'}>
                <XMarkOctagonIcon className={styles.avslåttIcon} />
                Ingen tidligere vurderinger
              </HStack>
            </Table.DataCell>
            <Table.DataCell>-</Table.DataCell>
            <Table.DataCell>-</Table.DataCell>
          </Table.Row>
        ) : (
          foreløpigBehandlingsutfall.tidligereVurderinger.map((segment) => (
            <Table.Row key={`${segment.periode.fom}`}>
              <Table.DataCell textSize={'small'}>
                <HStack gap={'space-8'} align={'center'}>
                  {segment.utfall == 'POTENSIELT_OPPFYLT' ? (
                    segment.rettighetstype ? (
                      <CheckmarkCircleIcon className={styles.godkjentIcon} />
                    ) : (
                      <QuestionmarkCircleIcon className={ownStyles.iconSubtle} />
                    )
                  ) : (
                    <XMarkOctagonIcon className={styles.avslåttIcon} />
                  )}
                  {mapTidligereVurderingTilTekst(segment)}
                </HStack>
              </Table.DataCell>
              <Table.DataCell textSize={'small'}>
                {formaterDatoForFrontend(segment.periode.fom)} - {formaterDatoForFrontend(segment.periode.tom)}
              </Table.DataCell>
            </Table.Row>
          ))
        )}
      </Table.Body>
    </TableStyled>
  );
};

function mapTidligereVurderingTilTekst(tidligereVurdering: ForeløpigBehandlingsutfall['tidligereVurderinger'][0]) {
  switch (tidligereVurdering.utfall) {
    case 'POTENSIELT_OPPFYLT':
      if (tidligereVurdering.rettighetstype) {
        return `Oppfyller ${mapRettighetsTypeTilTekst(tidligereVurdering.rettighetstype)}`;
      } else {
        if (tidligereVurdering.muligRettighetstypeFraNavkontor == 'SYKEPENGEERSTATNING') {
          return 'Bruker blir vurdert for AAP etter § 11-13';
        } else if (tidligereVurdering.muligRettighetstypeFraNavkontor == 'STUDENT') {
          return 'Bruker blir vurdert for AAP etter § 11-14';
        } else {
          return ''; // TODO skal ikke kunne havne her
        }
      }
    case 'IKKE_BEHANDLINGSGRUNNLAG':
      return 'Ikke behandlingsgrunnlag';
    case 'UUNNGÅELIG_AVSLAG':
      return 'Ingen rettighet';
  }
}
