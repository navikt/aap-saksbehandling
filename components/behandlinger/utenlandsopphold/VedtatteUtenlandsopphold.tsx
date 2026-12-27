'use client';

import { Checkbox, Table, Tag } from '@navikt/ds-react';
import { getLandNavn } from 'lib/utils/countries';

import {
  antallDager,
  erValgt,
  tilPeriodeFraBackend,
  VedtattOpphold,
  VedtattOppholdId,
  visPeriode,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { TableStyled } from 'components/tablestyled/TableStyled';

export const landnavn = (land: string) => getLandNavn(land)?.label ?? land;

type Props = {
  rader: VedtattOpphold[];
  /** Med valg vises en avkrysningsboks per opphold. `valgte` identifiserer de valgte oppholdene. */
  valg?: {
    valgte: VedtattOppholdId[];
    onVelg: (rad: VedtattOpphold, valgt: boolean) => void;
    onVelgAlle: (valgt: boolean) => void;
    readOnly: boolean;
  };
};

export const VedtatteUtenlandsopphold = ({ rader, valg }: Props) => {
  const antallValgte = valg ? rader.filter((rad) => erValgt(rad, valg.valgte)).length : 0;

  return (
    <TableStyled size="small">
      <Table.Header>
        <Table.Row>
          {valg && (
            <Table.DataCell>
              <Checkbox
                size="small"
                hideLabel
                checked={antallValgte === rader.length}
                indeterminate={antallValgte > 0 && antallValgte < rader.length}
                onChange={(event) => valg.onVelgAlle(event.target.checked)}
                readOnly={valg.readOnly}
              >
                Velg alle opphold
              </Checkbox>
            </Table.DataCell>
          )}
          <Table.HeaderCell scope="col">Land</Table.HeaderCell>
          <Table.HeaderCell scope="col">Periode</Table.HeaderCell>
          <Table.HeaderCell scope="col">Antall dager</Table.HeaderCell>
          <Table.HeaderCell scope="col">Utfall</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rader.map((rad) => {
          const { opphold, godkjent } = rad;
          const periode = tilPeriodeFraBackend(opphold);
          const land = landnavn(opphold.land);
          const valgt = valg ? erValgt(rad, valg.valgte) : false;
          return (
            <Table.Row key={`${godkjent}-${opphold.land}-${opphold.fom}-${opphold.tom}`} selected={valgt}>
              {valg && (
                <Table.DataCell>
                  <Checkbox
                    size="small"
                    hideLabel
                    checked={valgt}
                    onChange={(event) => valg.onVelg(rad, event.target.checked)}
                    readOnly={valg.readOnly}
                  >
                    {`Endre opphold i ${land} ${visPeriode(periode)}`}
                  </Checkbox>
                </Table.DataCell>
              )}
              <Table.DataCell>{land}</Table.DataCell>
              <Table.DataCell>{visPeriode(periode)}</Table.DataCell>
              <Table.DataCell>{antallDager(periode)} dager</Table.DataCell>
              <Table.DataCell>
                <Tag size="small" variant="outline" data-color={godkjent ? 'success' : 'danger'}>
                  {godkjent ? 'Innvilget' : 'Avslag'}
                </Tag>
              </Table.DataCell>
            </Table.Row>
          );
        })}
      </Table.Body>
    </TableStyled>
  );
};
