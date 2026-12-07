import { KnyttTilAnnenSakRequest } from 'components/saksoversikt/dokumentoversikt/KnyttTilSakModal';
import { clientFetch } from 'lib/clientApi';
import { RelevantDokumentType } from 'components/innhentdokumentasjon/relevantedokumenter/RelevanteDokumenter';
import { HentUtsendingsinfoResponse, Journalpost } from 'lib/types/journalpost';

const BASE_URL = '/saksbehandling';

export function clientHentAlleDokumenterPåSak(saksnummer: string) {
  return clientFetch<Journalpost[]>(`${BASE_URL}/api/dokumenter/sak/${saksnummer}`, 'GET');
}

export function clientHentAlleDokumenterPåBruker(request: object) {
  return clientFetch<Journalpost[]>(`${BASE_URL}/api/dokumenter/bruker`, 'POST', request);
}

export function clientKnyttTilAnnenSak(journalpostId: string, request: KnyttTilAnnenSakRequest) {
  return clientFetch<Journalpost[]>(`${BASE_URL}/api/dokumenter/${journalpostId}/knytttilannensak`, 'POST', request);
}

export function feilregistrerSakstilknytning(journalpostId: string) {
  return clientFetch<void>(
    `${BASE_URL}/api/dokumenter/${journalpostId}/feilregistrer/feilregistrersakstilknytning`,
    'POST'
  );
}

export function opphevFeilregistrertSakstilknytning(journalpostId: string) {
  return clientFetch<void>(
    `${BASE_URL}/api/dokumenter/${journalpostId}/feilregistrer/opphevfeilregistrertsakstilknytning`,
    'POST'
  );
}

export function clientHentRelevanteDokumenter(saksnummer: string, personIdent: string) {
  return clientFetch<RelevantDokumentType[]>(`${BASE_URL}/api/dokumenter/bruker/helsedokumenter`, 'POST', {
    saksnummer,
    personIdent,
  });
}

export function clientHentUtsendingsinfo(journalpostId: string) {
  return clientFetch<HentUtsendingsinfoResponse>(`${BASE_URL}/api/dokumenter/${journalpostId}/utsendingsinfo`, 'GET');
}

export async function clientHentDokument(journalpostId: number, dokumentInfoId: string): Promise<Blob> {
  const res = await fetch(`${BASE_URL}/api/dokumenter/${journalpostId}/${dokumentInfoId}`, { method: 'GET' });
  if (!res.ok) {
    throw new Error(`Kunne ikke hente dokumentet (HTTP ${res.status}).`);
  }
  return res.blob();
}
