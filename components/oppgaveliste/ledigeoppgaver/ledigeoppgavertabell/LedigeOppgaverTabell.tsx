import { BodyShort, CopyButton, Link as AkselLink, Table, Tooltip } from '@navikt/ds-react';
import { useFeatureFlag } from 'context/UnleashContext';
import { ScopedBackendSortState } from 'hooks/oppgave/BackendSorteringHook';
import { AktivKø } from 'hooks/oppgave/aktivkøHook';
import { OppgaveMedKontekst, SortBy } from 'lib/types/oppgaveTypes';
import { VurderingsbehovIntern, ÅrsakTilOpprettelse } from 'lib/types/types';
import { formaterDatoForFrontend } from 'lib/utils/date';
import {
  mapBehovskodeTilBehovstype,
  mapTilOppgaveBehandlingstypeTekst,
  mapTilÅrsakTilOpprettelseTilTekst,
} from 'lib/utils/oversettelser';
import { isOppgavelisteOppgaveSorteringSortBy } from 'lib/utils/request';
import { formaterTilNok, storForbokstavIHvertOrd } from 'lib/utils/string';
import { formaterVurderingsbehov } from 'lib/utils/vurderingsbehov';
import Link from 'next/link';
import { useState } from 'react';

import { Alert } from 'components/alert/Alert';
import { LedigeOppgaverMeny } from 'components/oppgaveliste/ledigeoppgaver/ledigeoppgavermeny/LedigeOppgaverMeny';
import { ManglerTilgangModal } from 'components/oppgaveliste/manglertilgangmodal/ManglerTilgangModal';
import { OppgaveIkkeLedigModal } from 'components/oppgaveliste/oppgaveikkeledigmodal/OppgaveIkkeLedigModal';
import { OppgaveInformasjon } from 'components/oppgaveliste/oppgaveinformasjon/OppgaveInformasjon';
import { SynkroniserEnhetModal } from 'components/oppgaveliste/synkroniserenhetmodal/SynkroniserEnhetModal';
import { TableStyled } from 'components/tablestyled/TableStyled';
import { TildelOppgaveModal } from 'components/tildeloppgavemodal/TildelOppgaveModal';
import { utledMaksdatoFraSykepenger } from 'lib/utils/sykepengermaksdato';
import { utledKravdatoFraArena, utledMaksdatoFraArena } from 'lib/utils/nysaketteropphør';

interface Props {
  oppgaver: OppgaveMedKontekst[];
  revalidateFunction: () => void;
  setSortBy: (orderBy: SortBy) => void;
  sort: ScopedBackendSortState<SortBy> | undefined;
  aktivKø: AktivKø | undefined;
  visBeløpKolonne: boolean;
  erNySakEtterOpphørKø: boolean;
}

export const LedigeOppgaverTabell = ({
  oppgaver,
  revalidateFunction,
  setSortBy,
  sort,
  aktivKø,
  visBeløpKolonne,
  erNySakEtterOpphørKø,
}: Props) => {
  const visMaksdatoSykepenger = useFeatureFlag('MaksdatoSykepenger');
  const [feilmelding, setFeilmelding] = useState<string>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [visSynkroniserEnhetModal, setVisSynkroniserEnhetModal] = useState<boolean>(false);
  const [saksbehandlerNavn, setSaksbehandlerNavn] = useState<string>();
  const [visOppgaveIkkeLedigModal, setVisOppgaveIkkeLedigModal] = useState<boolean>(false);

  return (
    <>
      <ManglerTilgangModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        revalidateFunction={revalidateFunction}
      />
      <TildelOppgaveModal revalidateFunction={revalidateFunction} />
      <SynkroniserEnhetModal
        visSynkroniserEnhetModal={visSynkroniserEnhetModal}
        setVisSynkroniserEnhetModal={setVisSynkroniserEnhetModal}
      />
      <OppgaveIkkeLedigModal
        visOppgaveIkkeLedigModal={visOppgaveIkkeLedigModal}
        setVisOppgaveIkkeLedigModal={setVisOppgaveIkkeLedigModal}
        saksbehandlerNavn={saksbehandlerNavn}
        revaliderOppgaver={revalidateFunction}
      />
      {feilmelding && <Alert variant={'error'}>{feilmelding}</Alert>}
      <TableStyled
        size={'small'}
        zebraStripes
        sort={sort}
        onSortChange={(sortKey) => {
          if (isOppgavelisteOppgaveSorteringSortBy(sortKey)) {
            setSortBy(sortKey);
          }
        }}
      >
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader textSize={'small'}>Navn</Table.ColumnHeader>
            <Table.ColumnHeader sortKey={'PERSONIDENT'} sortable={true} textSize={'small'}>
              Fnr
            </Table.ColumnHeader>
            <Table.ColumnHeader sortKey={'SAKSNUMMER'} sortable={true}>
              Sak
            </Table.ColumnHeader>
            <Table.ColumnHeader sortKey={'BEHANDLINGSTYPE'} sortable={true}>
              Behandlingstype
            </Table.ColumnHeader>
            <Table.ColumnHeader sortKey={'BEHANDLING_OPPRETTET'} sortable={true}>
              Beh. opprettet
            </Table.ColumnHeader>
            <Table.ColumnHeader sortKey={'ÅRSAK_TIL_OPPRETTELSE'} sortable={true}>
              Årsak
            </Table.ColumnHeader>
            <Table.ColumnHeader>Vurderingsbehov</Table.ColumnHeader>
            <Table.ColumnHeader sortKey={'AVKLARINGSBEHOV_KODE'} sortable={aktivKø?.type !== 'KVALITETSSIKRING'}>
              {aktivKø?.type !== 'KVALITETSSIKRING' ? 'Oppgave' : 'Kontor'}
            </Table.ColumnHeader>
            <Table.ColumnHeader sortKey={'OPPRETTET_TIDSPUNKT'} sortable={true}>
              Oppg. opprettet
            </Table.ColumnHeader>
            {visMaksdatoSykepenger && (
              <Table.ColumnHeader sortKey={erNySakEtterOpphørKø ? 'MAKSDATO_ARENA' : 'MAKSDATO_SP'} sortable={true}>
                {erNySakEtterOpphørKø ? 'Maksdato' : 'Maksdato SP'}
              </Table.ColumnHeader>
            )}
            {erNySakEtterOpphørKø && <Table.ColumnHeader>Kravdato</Table.ColumnHeader>}
            {visBeløpKolonne && (
              <Table.ColumnHeader sortKey={'TILBAKEKREVINGS_BELOP'} sortable={true}>
                Beløp
              </Table.ColumnHeader>
            )}
            {aktivKø?.type === 'HASTEMARKERING' && (
              <Table.ColumnHeader sortKey={'HASTEMARKERT_DATO'} sortable={true}>
                Hastemarkering opprettet
              </Table.ColumnHeader>
            )}
            <Table.HeaderCell></Table.HeaderCell>
            <Table.HeaderCell></Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {oppgaver.map((oppgave, i) => (
            <Table.Row key={`oppgave-${i}`}>
              <Table.DataCell textSize={'small'}>
                {oppgave.behandlingskontekst.saksnummer ? (
                  <AkselLink
                    as={Link}
                    prefetch={false}
                    href={`/saksbehandling/sak/${oppgave.behandlingskontekst.saksnummer}`}
                  >
                    {storForbokstavIHvertOrd(oppgave.personOgEnhet.personNavn)}
                  </AkselLink>
                ) : (
                  <span>{storForbokstavIHvertOrd(oppgave.personOgEnhet.personNavn)}</span>
                )}
              </Table.DataCell>
              <Table.DataCell textSize={'small'}>
                <CopyButton
                  copyText={oppgave.personOgEnhet.personIdent}
                  size="xsmall"
                  text={oppgave.personOgEnhet.personIdent}
                  iconPosition="right"
                />
              </Table.DataCell>
              <Table.DataCell textSize={'small'}>
                {oppgave.behandlingskontekst.saksnummer || oppgave.behandlingskontekst.journalpostId}
              </Table.DataCell>
              <Table.DataCell textSize={'small'}>
                {mapTilOppgaveBehandlingstypeTekst(oppgave.behandlingskontekst.behandlingstype)}
              </Table.DataCell>
              <Table.DataCell textSize={'small'}>{formaterDatoForFrontend(oppgave.behandlingOpprettet)}</Table.DataCell>
              <Table.DataCell textSize={'small'}>
                {oppgave.årsakTilOpprettelse != null
                  ? mapTilÅrsakTilOpprettelseTilTekst(oppgave.årsakTilOpprettelse as ÅrsakTilOpprettelse)
                  : ''}
              </Table.DataCell>
              <Table.DataCell style={{ maxWidth: '150px' }} textSize={'small'}>
                <Tooltip
                  content={oppgave.vurderingsbehov
                    .map((årsak) => formaterVurderingsbehov(årsak as VurderingsbehovIntern))
                    .join(', ')}
                >
                  <BodyShort truncate size={'small'}>
                    {oppgave.vurderingsbehov
                      .map((årsak) => formaterVurderingsbehov(årsak as VurderingsbehovIntern))
                      .join(', ')}
                  </BodyShort>
                </Tooltip>
              </Table.DataCell>
              <Table.DataCell style={{ maxWidth: '150px' }} textSize={'small'}>
                {aktivKø?.type === 'KVALITETSSIKRING' ? (
                  (oppgave.personOgEnhet.enhetForrigeOppgave?.navn ?? '-')
                ) : (
                  <Tooltip content={mapBehovskodeTilBehovstype(oppgave.avklaringsbehovKode)}>
                    <BodyShort truncate size={'small'}>
                      {mapBehovskodeTilBehovstype(oppgave.avklaringsbehovKode)}
                    </BodyShort>
                  </Tooltip>
                )}
              </Table.DataCell>
              <Table.DataCell textSize={'small'}>
                {formaterDatoForFrontend(oppgave.oppgaveMetadata.opprettetTidspunkt)}
              </Table.DataCell>
              {visMaksdatoSykepenger && (
                <Table.DataCell textSize={'small'}>
                  {erNySakEtterOpphørKø
                    ? utledMaksdatoFraArena(oppgave.nySakEtterOpphørArena)
                    : utledMaksdatoFraSykepenger(oppgave.gjenståendeSykedager)}
                </Table.DataCell>
              )}
              {erNySakEtterOpphørKø && (
                <Table.DataCell textSize={'small'}>
                  {utledKravdatoFraArena(oppgave.nySakEtterOpphørArena)}
                </Table.DataCell>
              )}

              {visBeløpKolonne && (
                <Table.DataCell textSize={'small'}>
                  {oppgave.behandlingskontekst.behandlingstype === 'TILBAKEKREVING'
                    ? formaterTilNok(oppgave.tilbakekrevingsVars?.tilbakekrevings_beløp)
                    : ''}
                </Table.DataCell>
              )}
          {oppgaver.map((oppgave, i) => {
            const hastemarkertTidspunkt = oppgave.oppgavelisteTags.markeringer.find(
              (markering) => markering.markeringType === 'HASTER'
            )?.opprettetTidspunkt;

            return (
              <Table.Row key={`oppgave-${i}`}>
                <Table.DataCell textSize={'small'}>
                  {oppgave.behandlingskontekst.saksnummer ? (
                    <AkselLink
                      as={Link}
                      prefetch={false}
                      href={`/saksbehandling/sak/${oppgave.behandlingskontekst.saksnummer}`}
                    >
                      {storForbokstavIHvertOrd(oppgave.personOgEnhet.personNavn)}
                    </AkselLink>
                  ) : (
                    <span>{storForbokstavIHvertOrd(oppgave.personOgEnhet.personNavn)}</span>
                  )}
                </Table.DataCell>
                <Table.DataCell textSize={'small'}>
                  <CopyButton
                    copyText={oppgave.personOgEnhet.personIdent}
                    size="xsmall"
                    text={oppgave.personOgEnhet.personIdent}
                    iconPosition="right"
                  />
                </Table.DataCell>
                <Table.DataCell textSize={'small'}>
                  {oppgave.behandlingskontekst.saksnummer || oppgave.behandlingskontekst.journalpostId}
                </Table.DataCell>
                <Table.DataCell textSize={'small'}>
                  {mapTilOppgaveBehandlingstypeTekst(oppgave.behandlingskontekst.behandlingstype)}
                </Table.DataCell>
                <Table.DataCell textSize={'small'}>
                  {formaterDatoForFrontend(oppgave.behandlingOpprettet)}
                </Table.DataCell>
                <Table.DataCell textSize={'small'}>
                  {oppgave.årsakTilOpprettelse != null
                    ? mapTilÅrsakTilOpprettelseTilTekst(oppgave.årsakTilOpprettelse as ÅrsakTilOpprettelse)
                    : ''}
                </Table.DataCell>
                <Table.DataCell style={{ maxWidth: '150px' }} textSize={'small'}>
                  <Tooltip
                    content={oppgave.vurderingsbehov
                      .map((årsak) => formaterVurderingsbehov(årsak as VurderingsbehovIntern))
                      .join(', ')}
                  >
                    <BodyShort truncate size={'small'}>
                      {oppgave.vurderingsbehov
                        .map((årsak) => formaterVurderingsbehov(årsak as VurderingsbehovIntern))
                        .join(', ')}
                    </BodyShort>
                  </Tooltip>
                </Table.DataCell>
                <Table.DataCell style={{ maxWidth: '150px' }} textSize={'small'}>
                  {aktivKø?.type === 'KVALITETSSIKRING' ? (
                    (oppgave.personOgEnhet.enhetForrigeOppgave?.navn ?? '-')
                  ) : (
                    <Tooltip content={mapBehovskodeTilBehovstype(oppgave.avklaringsbehovKode)}>
                      <BodyShort truncate size={'small'}>
                        {mapBehovskodeTilBehovstype(oppgave.avklaringsbehovKode)}
                      </BodyShort>
                    </Tooltip>
                  )}
                </Table.DataCell>
                <Table.DataCell textSize={'small'}>
                  {formaterDatoForFrontend(oppgave.oppgaveMetadata.opprettetTidspunkt)}
                </Table.DataCell>
                {visMaksdatoSykepenger && (
                  <Table.DataCell textSize={'small'}>
                    {utledMaksdatoFraSykepenger(oppgave.gjenståendeSykedager)}
                  </Table.DataCell>
                )}
                {visBeløpKolonne && (
                  <Table.DataCell textSize={'small'}>
                    {oppgave.behandlingskontekst.behandlingstype === 'TILBAKEKREVING'
                      ? formaterTilNok(oppgave.tilbakekrevingsVars?.tilbakekrevings_beløp)
                      : ''}
                  </Table.DataCell>
                )}
                {aktivKø?.type === 'HASTEMARKERING' && (
                  <Table.DataCell textSize={'small'}>
                    {hastemarkertTidspunkt && formaterDatoForFrontend(hastemarkertTidspunkt)}
                  </Table.DataCell>
                )}

                <Table.DataCell textSize={'small'}>
                  <OppgaveInformasjon oppgave={oppgave} />
                </Table.DataCell>

                <Table.DataCell textSize={'small'} align={'right'}>
                  <LedigeOppgaverMeny
                    oppgave={oppgave}
                    setFeilmelding={setFeilmelding}
                    setÅpenModal={setIsModalOpen}
                    setVisSynkroniserEnhetModal={setVisSynkroniserEnhetModal}
                    revaliderOppgaver={revalidateFunction}
                    setVisOppgaveIkkeLedigModal={setVisOppgaveIkkeLedigModal}
                    setSaksbehandlerNavn={setSaksbehandlerNavn}
                  />
                </Table.DataCell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </TableStyled>
    </>
  );
};
