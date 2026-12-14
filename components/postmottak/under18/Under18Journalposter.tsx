'use client';

import { BodyShort, Box, HStack, Label, Link, List, Tag, Tooltip } from '@navikt/ds-react';
import { isAfter, parseISO } from 'date-fns';
import { useJournalposter } from 'context/postmottak/JournalposterContext';
import { JournalpostOversikt, Under18Grunnlag } from 'lib/types/postmottakTypes';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { mapBehovskodeTilBehovstype } from 'lib/utils/oversettelser';

function fremdrift(behandling: Under18Grunnlag['behandling']) {
  if (behandling.prosesseringFeilet) return 'Prosesseringen har feilet';
  if (behandling.vent.length) {
    return behandling.vent
      .map(({ frist }) => (frist ? `På vent til ${formaterDatoForFrontend(frist)}` : 'På vent'))
      .join(', ');
  }
  if (behandling.status === 'AVSLUTTET') return 'Avsluttet i postmottak';
  if (behandling.åpneBehov.length) {
    return behandling.åpneBehov.map(({ kode }) => mapBehovskodeTilBehovstype(kode)).join(', ');
  }
  switch (behandling.aktivtSteg) {
    case 'AVKLAR_UNDER18':
      return 'Avklar søknaden';
    case 'AVKLAR_UNDER18_SAMTYKKE':
      return 'Avklar samtykke';
    case 'OPPRETT_UNDER18_SAK':
      return 'Oppretter Kelvin-sak';
    case 'OPPRETT_UNDER18_DOKUMENTBEHANDLINGER':
      return 'Oppretter dokumentbehandlinger';
    case 'DIGITALISER_DOKUMENT':
      return 'Digitalisering';
    case 'OVERLEVER_TIL_FAGSYSTEM':
      return 'Overlevering til fagsystem';
    case 'IVERKSETTES':
      return 'Avslutter behandlingen';
    default:
      return 'Under behandling';
  }
}

export function Under18Journalposter({ grunnlag }: { grunnlag: Under18Grunnlag }) {
  const { journalposter, behandlingOpprettet } = useJournalposter();
  const journalposterEtterId = new Map<string, Pick<JournalpostOversikt, 'journalpostId' | 'tittel' | 'dato'>>(
    journalposter.map((journalpost) => [journalpost.journalpostId, journalpost])
  );
  for (const søknad of grunnlag.søknader) {
    const journalpostId = String(søknad.journalpostId);
    if (!journalposterEtterId.has(journalpostId)) {
      journalposterEtterId.set(journalpostId, { journalpostId, dato: '' });
    }
  }
  if (journalposterEtterId.size === 0) return null;

  return (
    <Box
      as="section"
      aria-label="Journalførte dokumenter"
      maxWidth="30rem"
      background="raised"
      borderColor="neutral-subtleA"
      borderWidth="1"
      borderRadius="12"
      overflow="hidden"
    >
      <Box
        background="neutral-moderateA"
        borderColor="neutral-subtleA"
        borderWidth="0 0 1 0"
        paddingInline="space-16"
        paddingBlock="space-12"
      >
        <Label as="p">Journalførte dokumenter</Label>
      </Box>
      <Box paddingInline="space-16" paddingBlock="space-12">
        <List size="small">
          {[...journalposterEtterId.values()].map(({ journalpostId, tittel, dato }) => {
            const søknad = grunnlag.søknader.find((søknad) => String(søknad.journalpostId) === journalpostId);
            return (
              <List.Item key={journalpostId}>
                <HStack gap="space-4" align="center">
                  <BodyShort size="small">
                    {tittel ? `${tittel} (Journalpost ${journalpostId})` : `Journalpost ${journalpostId}`}
                    {dato && ` (${formaterDatoForFrontend(dato)})`}
                    {søknad?.tilknyttetJournalpostId && ` · Tilknyttet journalpost ${søknad.tilknyttetJournalpostId}`}
                  </BodyShort>
                  {dato && isAfter(parseISO(dato), parseISO(behandlingOpprettet)) && (
                    <Tag data-color="info" size="xsmall" variant="outline">
                      Ny
                    </Tag>
                  )}
                </HStack>
                {søknad?.dokumentbehandling && (
                  <>
                    <BodyShort size="small">{fremdrift(søknad.dokumentbehandling)}</BodyShort>
                    <Tooltip content={`Journalpost ${journalpostId}`} describesChild>
                      <Link href={`/postmottak/${søknad.dokumentbehandling.referanse}`}>Åpne dokumentbehandling</Link>
                    </Tooltip>
                  </>
                )}
              </List.Item>
            );
          })}
        </List>
      </Box>
    </Box>
  );
}
