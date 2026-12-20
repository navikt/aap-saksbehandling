'use client';

import { InboxDownIcon, InboxUpIcon, PencilIcon, PlusIcon, TrashIcon } from '@navikt/aksel-icons';
import {
  BodyShort,
  Button,
  Checkbox,
  Heading,
  HStack,
  Link,
  Modal,
  Switch,
  Table,
  TextField,
  UNSAFE_Combobox,
  VStack,
} from '@navikt/ds-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import useSWR from 'swr';
import { Alert } from 'components/alert/Alert';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { clientHentAlleDokumenterPåSak } from 'lib/dokumentClientApi';
import { Datotype, Journalposttype } from 'lib/types/journalpost';
import { Dokumentkilde } from 'lib/types/types';
import { isError, isSuccess } from 'lib/utils/api';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { isMatch } from 'date-fns';
import styles from './Dokumentreferanser.module.css';

interface Props {
  kilder: Dokumentkilde[];
  onChange: (kilder: Dokumentkilde[]) => void;
  readOnly: boolean;
}

function dokumentnøkkel(dokument: Pick<Dokumentkilde, 'journalpostId' | 'dokumentInfoId'>) {
  return JSON.stringify([dokument.journalpostId, dokument.dokumentInfoId]);
}

function dokumentlenke(dokument: Pick<Dokumentkilde, 'journalpostId' | 'dokumentInfoId'>) {
  return `/saksbehandling/api/dokumenter/${encodeURIComponent(dokument.journalpostId)}/${encodeURIComponent(dokument.dokumentInfoId)}`;
}

export const Dokumentreferanser = ({ kilder, onChange, readOnly }: Props) => {
  const [visDokumentvelger, setVisDokumentvelger] = useState(false);
  const [dokumentTilRedigering, setDokumentTilRedigering] = useState<Dokumentkilde>();

  return (
    <VStack gap="space-8">
      <Heading size="xsmall" level="3">
        Dokumenter brukt i vurderingen
      </Heading>
      {kilder.length > 0 && (
        <ul aria-label="Valgte dokumenter">
          {kilder.map((kilde) => (
            <li key={dokumentnøkkel(kilde)}>
              <HStack gap="space-8" align="center">
                <Link href={dokumentlenke(kilde)} target="_blank" rel="noopener noreferrer">
                  {kilde.dokumentnavn}
                </Link>
                <BodyShort size="small">{formaterDatoForFrontend(kilde.journalføringsdato)}</BodyShort>
                {!readOnly && (
                  <>
                    <Button
                      type="button"
                      variant="tertiary"
                      size="small"
                      icon={<PencilIcon aria-hidden />}
                      aria-label={`Rediger navn på ${kilde.dokumentnavn}`}
                      onClick={() => setDokumentTilRedigering(kilde)}
                    />
                    <Button
                      type="button"
                      variant="tertiary"
                      size="small"
                      icon={<TrashIcon aria-hidden />}
                      aria-label={`Fjern ${kilde.dokumentnavn}`}
                      onClick={() => onChange(kilder.filter((k) => dokumentnøkkel(k) !== dokumentnøkkel(kilde)))}
                    />
                  </>
                )}
              </HStack>
            </li>
          ))}
        </ul>
      )}
      {!readOnly && (
        <HStack>
          <Button
            type="button"
            variant="tertiary"
            size="small"
            icon={<PlusIcon aria-hidden />}
            onClick={() => setVisDokumentvelger(true)}
          >
            Legg til
          </Button>
        </HStack>
      )}
      {kilder.length > 0 && (
        <section aria-label="Slik vil kildene vises i brevet">
          <Heading size="xsmall" level="4">
            Slik vil kildene vises i brevet
          </Heading>
          <BodyShort size="small">Vi har lagt vekt på følgende dokumenter i vurderingen:</BodyShort>
          <ul>
            {kilder.map((kilde) => (
              <li key={dokumentnøkkel(kilde)}>
                {kilde.dokumentnavn} ({formaterDatoForFrontend(kilde.journalføringsdato)})
              </li>
            ))}
          </ul>
        </section>
      )}
      {visDokumentvelger && !readOnly && (
        <VelgDokumenterModal
          kilder={kilder}
          onClose={() => setVisDokumentvelger(false)}
          onBekreft={(valgteKilder) => {
            onChange(valgteKilder);
            setVisDokumentvelger(false);
          }}
        />
      )}
      {dokumentTilRedigering && !readOnly && (
        <RedigerDokumentnavnModal
          navn={dokumentTilRedigering.dokumentnavn}
          onClose={() => setDokumentTilRedigering(undefined)}
          onLagre={(navn) => {
            onChange(
              kilder.map((kilde) =>
                dokumentnøkkel(kilde) === dokumentnøkkel(dokumentTilRedigering)
                  ? { ...kilde, dokumentnavn: navn }
                  : kilde
              )
            );
            setDokumentTilRedigering(undefined);
          }}
        />
      )}
    </VStack>
  );
};

interface RedigerDokumentnavnModalProps {
  navn: string;
  onClose: () => void;
  onLagre: (navn: string) => void;
}

const RedigerDokumentnavnModal = ({ navn, onClose, onLagre }: RedigerDokumentnavnModalProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ navn: string }>({ defaultValues: { navn } });
  const lagre = handleSubmit((data) => onLagre(data.navn.trim()));

  return (
    <Modal open onClose={onClose} header={{ heading: 'Rediger dokumentnavn' }} width="small">
      <Modal.Body>
        <TextField
          label="Dokumentnavn"
          description="Navnet brukes i vurderingen og brevet. Originaltittelen på dokumentet endres ikke."
          {...register('navn', { validate: (value) => value.trim().length > 0 || 'Du må oppgi et dokumentnavn' })}
          error={errors.navn?.message}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              event.stopPropagation();
              void lagre();
            }
          }}
        />
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" onClick={() => lagre()}>
          Lagre navn
        </Button>
        <Button type="button" variant="secondary" onClick={onClose}>
          Avbryt
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

interface ModalProps {
  kilder: Dokumentkilde[];
  onClose: () => void;
  onBekreft: (kilder: Dokumentkilde[]) => void;
}

const typeAlternativer = [
  { value: Journalposttype.I, label: 'Innkommende' },
  { value: Journalposttype.U, label: 'Utgående' },
];

const VelgDokumenterModal = ({ kilder, onClose, onBekreft }: ModalProps) => {
  const { saksnummer } = useParamsMedType();
  const { data, error, mutate } = useSWR(`api/dokumenter/sak/${saksnummer}`, () =>
    clientHentAlleDokumenterPåSak(saksnummer)
  );
  const [utvalg, setUtvalg] = useState(kilder);
  const [typer, setTyper] = useState<string[]>([Journalposttype.I]);
  const [visMeldekort, setVisMeldekort] = useState(false);
  const dokumenter = (isSuccess(data) ? data.data : [])
    .filter((journalpost) => typer.length === 0 || typer.includes(journalpost.journalposttype))
    .flatMap((journalpost) =>
      journalpost.dokumenter.map((dokument) => {
        const dato = journalpost.relevanteDatoer?.find((dato) => dato.datotype === Datotype.DATO_JOURNALFOERT)?.dato;
        const journalføringsdato = dato?.split('T')[0];
        const kilde: Dokumentkilde | undefined =
          journalpost.journalpostId.trim() &&
          dokument.dokumentInfoId.trim() &&
          dokument.tittel.trim() &&
          journalføringsdato &&
          isMatch(journalføringsdato, 'yyyy-MM-dd')
            ? {
                journalpostId: journalpost.journalpostId,
                dokumentInfoId: dokument.dokumentInfoId,
                dokumentnavn: dokument.tittel,
                journalføringsdato,
              }
            : undefined;
        return {
          ...dokument,
          journalpostId: journalpost.journalpostId,
          journalposttype: journalpost.journalposttype,
          journalføringsdato: kilde?.journalføringsdato,
          kilde,
        };
      })
    )
    .filter((dokument) => visMeldekort || !['00-10.02', '00-10.03'].some((kode) => dokument.brevkode?.includes(kode)))
    .toSorted((a, b) => (b.journalføringsdato ?? '').localeCompare(a.journalføringsdato ?? ''));
  const kanBekrefte = isSuccess(data) && !error;

  return (
    <Modal open onClose={onClose} header={{ heading: 'Velg dokumenter' }} width="900px">
      <Modal.Body>
        <VStack gap="space-16">
          <HStack gap="space-16" align="end">
            <UNSAFE_Combobox
              label="Innkommende/utgående"
              options={typeAlternativer}
              selectedOptions={typeAlternativer.filter((type) => typer.includes(type.value))}
              isMultiSelect
              shouldAutocomplete={false}
              className={styles.filter}
              onToggleSelected={(type, isSelected) =>
                setTyper((gjeldende) => (isSelected ? [...gjeldende, type] : gjeldende.filter((t) => t !== type)))
              }
            />
            <Switch checked={visMeldekort} onChange={(event) => setVisMeldekort(event.target.checked)}>
              Vis meldekort
            </Switch>
          </HStack>
          {isError(data) && <ApiException apiResponses={[data]} />}
          {error && <Alert variant="error">Kunne ikke hente dokumentene. Prøv igjen.</Alert>}
          {(isError(data) || error) && (
            <Button type="button" variant="secondary" onClick={() => void mutate()}>
              Prøv igjen
            </Button>
          )}
          {!data && !error && <BodyShort role="status">Henter dokumenter …</BodyShort>}
          {isSuccess(data) && (
            <div className={styles.tabell}>
              <Table size="small">
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>
                      <span className="aksel-sr-only">Velg dokument</span>
                    </Table.HeaderCell>
                    <Table.HeaderCell>Dokument</Table.HeaderCell>
                    <Table.HeaderCell>Brevkode</Table.HeaderCell>
                    <Table.HeaderCell>Journalført</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {dokumenter.map((dokument) => {
                    const valgt = utvalg.some((kilde) => dokumentnøkkel(kilde) === dokumentnøkkel(dokument));
                    const harTilgang = dokument.dokumentvarianter.some((variant) => variant.saksbehandlerHarTilgang);
                    return (
                      <Table.Row key={dokumentnøkkel(dokument)} selected={valgt}>
                        <Table.DataCell>
                          <Checkbox
                            hideLabel
                            checked={valgt}
                            disabled={!dokument.kilde || !harTilgang}
                            onChange={(event) => {
                              const kilde = dokument.kilde;
                              if (kilde) {
                                setUtvalg((gjeldende) =>
                                  event.target.checked
                                    ? [...gjeldende, kilde]
                                    : gjeldende.filter((k) => dokumentnøkkel(k) !== dokumentnøkkel(kilde))
                                );
                              }
                            }}
                          >
                            Velg {dokument.tittel}
                          </Checkbox>
                        </Table.DataCell>
                        <Table.DataCell>
                          <HStack gap="space-16" align="center" wrap={false}>
                            {dokument.journalposttype === Journalposttype.I && (
                              <InboxDownIcon
                                title="Innkommende"
                                className={`${styles.dokumenttype} ${styles.inngaaende}`}
                              />
                            )}
                            {dokument.journalposttype === Journalposttype.U && (
                              <InboxUpIcon title="Utgående" className={`${styles.dokumenttype} ${styles.utgaaende}`} />
                            )}
                            {harTilgang ? (
                              <Link href={dokumentlenke(dokument)} target="_blank" rel="noopener noreferrer">
                                {dokument.tittel}
                              </Link>
                            ) : (
                              <BodyShort size="small">{dokument.tittel}</BodyShort>
                            )}
                          </HStack>
                          {!dokument.kilde && (
                            <BodyShort size="small">
                              Dokumentet mangler dokument-ID, tittel eller gyldig journalføringsdato og kan ikke velges.
                            </BodyShort>
                          )}
                          {!harTilgang && <BodyShort size="small">Du har ikke tilgang til dokumentet.</BodyShort>}
                        </Table.DataCell>
                        <Table.DataCell>{dokument.brevkode}</Table.DataCell>
                        <Table.DataCell>
                          {dokument.journalføringsdato
                            ? formaterDatoForFrontend(dokument.journalføringsdato)
                            : 'Mangler'}
                        </Table.DataCell>
                      </Table.Row>
                    );
                  })}
                  {dokumenter.length === 0 && (
                    <Table.Row>
                      <Table.DataCell colSpan={4}>Ingen dokumenter passer med de valgte filtrene.</Table.DataCell>
                    </Table.Row>
                  )}
                </Table.Body>
              </Table>
            </div>
          )}
        </VStack>
      </Modal.Body>
      <Modal.Footer className={styles.footer}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Avbryt
        </Button>
        <Button type="button" disabled={!kanBekrefte} onClick={() => onBekreft(utvalg)}>
          Bekreft
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
