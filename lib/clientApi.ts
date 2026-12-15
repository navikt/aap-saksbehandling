import { Behandler } from 'components/innhentdokumentasjon/innhentdokumentasjonskjema/InnhentDokumentasjonSkjema';
import {
  AktivitetspliktMedTrekkRespons,
  BehandlingFlytOgTilstand,
  BehandlingsFlytAvklaringsbehovKode,
  BehandlingsHistorikk,
  BekreftVurderingerOppfølgingGrunnlag,
  BestillLegeerklæring,
  Brev,
  BrevdataDto,
  ForenkletBehandling,
  ForhåndsvisDialogmelding,
  ForhåndsvisDialogmeldingResponse,
  GjenåpneAvklaringsbehovPåBehandling,
  HarRegistrertTimerResponse,
  KanDistribuereBrevRequest,
  KanDistribuereBrevResponse,
  KanDistribuereBrevV2Request,
  KvalitetssikringTilgang,
  LøsAvklaringsbehovPåBehandling,
  LøsPeriodisertBehovPåBehandling,
  MeldePerioderMedMEldekortResponse,
  MellomlagretVurderingRequest,
  MellomlagretVurderingResponse,
  Mottaker,
  NavEnheterResponse,
  NavEnhetRequest,
  OppdaterMeldekortRequest,
  OppdaterMeldekortResponse,
  OpprettAktivitetspliktBehandlingDto,
  OpprettUtenlandsoppholdBehandlingDto,
  OpprettDummySakDto,
  OpprettTestcase,
  RegistrerMeldedatoRequest,
  SakPersoninfo,
  SaksinfoDTO,
  SettPåVent,
  ForenkletBrevbestillingResponse,
} from './types/types';
import { getErrorMessage } from 'lib/utils/errorUtil';
import { formaterDatoForBackend } from 'lib/utils/date';
import { ClientConfig } from 'lib/types/clientTypes';
import { FetchResponse } from 'lib/utils/api';
import { TilgangResponse } from 'lib/services/tilgangservice/tilgangsService';
import { OpprettMarkeringDto, SaksbehandlerSøkRespons, TildelOppgaveRequest } from 'lib/types/oppgaveTypes';
import { MellomLagringIdentifikator } from 'app/saksbehandling/api/mellomlagring/route';
import { isLocal } from 'lib/utils/environment';
import { buildOAuthLoginUrl } from 'lib/services/azure/redirectUtils';
import { KodeverkResponse } from 'lib/types/kodeverk';
import { FinnGosysOppgaverQueryParams, FinnGosysOppgaverResponse } from 'lib/types/gosysTypes';
import { FastlegeResponse, MeldingerResponse } from 'lib/types/behandlerdialog';

const BASE_URL = '/saksbehandling';

export async function clientFetch<ResponseBody>(
  url: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT',
  body?: object
): Promise<FetchResponse<ResponseBody>> {
  try {
    const res = await fetch(url, {
      method,
      body: body && JSON.stringify(body),
    });

    if (res.status === 401) {
      window.location.href = buildOAuthLoginUrl(window.location.pathname);
      return new Promise(() => {});
    }

    return await res.json();
  } catch (e) {
    return {
      type: 'ERROR',
      status: 500,
      apiException: {
        message: getErrorMessage(e),
      },
    };
  }
}

export function clientLagreMellomlagring(request: MellomlagretVurderingRequest) {
  return clientFetch<MellomlagretVurderingResponse>(`${BASE_URL}/api/mellomlagring`, 'POST', request);
}

export function clientSlettMellomlagring(request: MellomLagringIdentifikator) {
  return clientFetch(`${BASE_URL}/api/mellomlagring`, 'DELETE', request);
}

export function clientSettBehandlingPåVent(referanse: string, settPåVent: SettPåVent) {
  return clientFetch(`${BASE_URL}/api/behandling/${referanse}/sett-paa-vent`, 'POST', settPåVent);
}

export function clientOpprettSak(sak: OpprettTestcase) {
  return clientFetch(`${BASE_URL}/api/test/opprett`, 'POST', sak);
}

export function clientLeggTilInstitusjonsopphold(saksnummer: string, body: Object) {
  return clientFetch(`${BASE_URL}/api/test/endre/${saksnummer}/legg-til-institusjonsopphold`, 'POST', body);
}

export function clientLeggTilYrkesskade(saksnummer: string, body: LeggTilYrkesskadeRequest) {
  return clientFetch(`${BASE_URL}/api/test/endre/${saksnummer}/legg-til-yrkesskade`, 'POST', body);
}

export function clientLeggTilKravVurdering(saksnummer: string, body: object) {
  return clientFetch(`${BASE_URL}/api/test/endre/${saksnummer}/legg-til-kravvurdering`, 'POST', body);
}

export function clientOpprettDummySak(sak: OpprettDummySakDto) {
  return clientFetch(`${BASE_URL}/api/test/opprettDummySak`, 'POST', sak);
}

export function clientHentAlleSaker() {
  return clientFetch<SaksinfoDTO[]>(`${BASE_URL}/api/sak/siste/20`, 'GET');
}

export function clientHentSisteBehandlinger(antall: number) {
  return clientFetch<ForenkletBehandling[]>(`${BASE_URL}/api/behandling/siste/${antall}`, 'GET');
}

export function clientLøsPeriodisertBehov(avklaringsBehov: LøsPeriodisertBehovPåBehandling) {
  return clientFetch(`${BASE_URL}/api/behandling/los-periodisert-behov/`, 'POST', avklaringsBehov);
}

export function clientLøsBehov(avklaringsBehov: LøsAvklaringsbehovPåBehandling | GjenåpneAvklaringsbehovPåBehandling) {
  return clientFetch(`${BASE_URL}/api/behandling/los-behov/`, 'POST', avklaringsBehov);
}

export function clientKanDistribuereBrev(brevbestillingReferanse: string, request: KanDistribuereBrevRequest) {
  return clientFetch<KanDistribuereBrevResponse>(
    `${BASE_URL}/api/${brevbestillingReferanse}/kan-distribuere-brev`,
    'POST',
    request
  );
}

export function clientHentBrevForSak(saksnummer: string) {
  return clientFetch<ForenkletBrevbestillingResponse[]>(`${BASE_URL}/api/brev/sak/${saksnummer}`, 'GET');
}

export function clientKanDistribuereBrevV2(brevbestillingReferanse: string, request: KanDistribuereBrevV2Request) {
  return clientFetch<Boolean>(`${BASE_URL}/api/${brevbestillingReferanse}/v2/kan-distribuere-brev`, 'POST', request);
}

export function clientOpprettAktivitetsplikt(saksnummer: string, data: OpprettAktivitetspliktBehandlingDto) {
  return clientFetch(`${BASE_URL}/api/sak/${saksnummer}/opprettAktivitetspliktBehandling`, 'POST', data);
}

export function clientOpprettUtenlandsoppholdBehandling(
  saksnummer: string,
  data: OpprettUtenlandsoppholdBehandlingDto
) {
  return clientFetch(`${BASE_URL}/api/sak/${saksnummer}/opprettUtenlandsoppholdBehandling`, 'POST', data);
}

export function clientSøkPåBehandler(fritekst: string, saksnummer: string) {
  return clientFetch<Behandler[]>(`${BASE_URL}/api/dokumentinnhenting/behandleroppslag`, 'POST', {
    fritekst: fritekst,
    saksnummer: saksnummer,
  });
}

export function clientHentFastlege(saksnummer: string) {
  return clientFetch<FastlegeResponse>(
    `${BASE_URL}/api/dokumentinnhenting/behandleroppslag/fastlege/${saksnummer}`,
    'GET'
  );
}

export function clientHentFlyt(behandlingsreferanse: string) {
  return clientFetch<BehandlingFlytOgTilstand>(`${BASE_URL}/api/behandling/${behandlingsreferanse}/flyt`, 'GET');
}

export function clientHentBekreftVurderingerOppfølgingGrunnlag(behandlingsreferanse: string) {
  return clientFetch<BekreftVurderingerOppfølgingGrunnlag>(
    `${BASE_URL}/api/grunnlag/${behandlingsreferanse}/bekreftvurderinger`,
    'GET'
  );
}

export function clientHentTilgangForKvalitetssikring(referanse: string) {
  return clientFetch<KvalitetssikringTilgang>(
    `${BASE_URL}/api/behandling/${referanse}/kvalitetssikring-tilgang`,
    'GET'
  );
}

export function clientHentSakshistorikk(saksnummer: string) {
  return clientFetch<Array<BehandlingsHistorikk>>(`${BASE_URL}/api/sak/${saksnummer}/historikk`, 'GET');
}

export function hentAlleDialogmeldingerMedDokumentIdPåSak(saksnummer: string) {
  return clientFetch<MeldingerResponse>(`${BASE_URL}/api/dokumentinnhenting/syfo/dialogmeldinger/${saksnummer}`, 'GET');
}

export function clientSendPåminnelsePåLegeerklæring(dialogmeldingId: string, behandlingsreferanse: string) {
  return clientFetch(`${BASE_URL}/api/dokumentinnhenting/paaminnelse/send`, 'POST', {
    dialogmeldingUuid: dialogmeldingId,
    behandlingsreferanse: behandlingsreferanse,
  });
}

export function clientAvbrytPåminnelsePåLegeerklæring(dialogmeldingId: string, behandlingsreferanse: string) {
  return clientFetch(`${BASE_URL}/api/dokumentinnhenting/paaminnelse/avbryt`, 'POST', {
    dialogmeldingUuid: dialogmeldingId,
    behandlingsreferanse: behandlingsreferanse,
  });
}

export function clientGjenopptaPåminnelsePåLegeerklæring(dialogmeldingId: string, behandlingsreferanse: string) {
  return clientFetch(`${BASE_URL}/api/dokumentinnhenting/paaminnelse/gjenoppta`, 'POST', {
    dialogmeldingUuid: dialogmeldingId,
    behandlingsreferanse: behandlingsreferanse,
  });
}

export function clientBestillDialogmelding(bestilling: BestillLegeerklæring) {
  return clientFetch(`${BASE_URL}/api/dokumentinnhenting/bestill`, 'POST', bestilling);
}

export function clientForhåndsvisDialogmelding(dialogmelding: ForhåndsvisDialogmelding) {
  return clientFetch<ForhåndsvisDialogmeldingResponse>(
    `${BASE_URL}/api/dokumentinnhenting/forhaandsvis`,
    'POST',
    dialogmelding
  );
}

const lokalFakeUthentingAvEnheter = isLocal();
export function clientHentAlleNavenheter(behandlingReferanse: string, input: NavEnhetRequest) {
  if (lokalFakeUthentingAvEnheter) {
    const res: FetchResponse<NavEnheterResponse[]> = {
      type: 'SUCCESS',
      data: [
        {
          navn: 'Nav Løten',
          enhetsnummer: '0415',
        },
        {
          navn: 'Nav Asker',
          enhetsnummer: '0220',
        },
        {
          navn: 'Nav Grorud',
          enhetsnummer: '0328',
        },
      ],
    };

    return res;
  }

  return clientFetch<NavEnheterResponse[]>(`${BASE_URL}/api/navenhet/${behandlingReferanse}/finn`, 'POST', input);
}

export function clientMellomlagreBrev(brevbestillingReferanse: string, brev: Brev) {
  return clientFetch(`${BASE_URL}/api/brev/${brevbestillingReferanse}/oppdater`, 'POST', brev);
}

export function clientOppdaterBrevdata(brevbestillingReferanse: string, brevdata: BrevdataDto) {
  return clientFetch(`${BASE_URL}/api/brev/${brevbestillingReferanse}/oppdater-brevdata`, 'PUT', brevdata);
}

export function clientOppdaterBrevmal(brevbestillingReferanse: string) {
  return clientFetch(`${BASE_URL}/api/brev/${brevbestillingReferanse}/oppdater-brevmal`, 'PUT');
}

export function clientOppdaterMottakere(brevbestillingReferanse: string, mottaker: Mottaker, kopimottaker?: Mottaker) {
  return clientFetch<FetchResponse<void>>(`${BASE_URL}/api/brev/${brevbestillingReferanse}/oppdater-mottakere`, 'PUT', {
    mottaker,
    kopimottaker,
  });
}

export function clientBestillTestBrev(behandlingReferanse: string) {
  return clientFetch(`${BASE_URL}/api/test/bestill/brev`, 'POST', { behandlingReferanse });
}

export function clientSendHendelse(saksnummer: string, body: Object) {
  return clientFetch(`${BASE_URL}/api/hendelse/sak/${saksnummer}/send`, 'POST', body);
}

export function clientConfig() {
  return clientFetch<ClientConfig>('/api/config', 'GET');
}

export function clientHentLandkoderIso2() {
  return clientFetch<KodeverkResponse>('/api/kodeverk/landkoderiso2', 'GET');
}

export function clientHentPostnummer() {
  return clientFetch<KodeverkResponse>('/api/kodeverk/postnummer', 'GET');
}

export async function clientSjekkTilgang(behandlingsreferanse: string, behovsKode: BehandlingsFlytAvklaringsbehovKode) {
  return clientFetch<TilgangResponse>(`${BASE_URL}/api/behandling/${behandlingsreferanse}/sjekk-tilgang`, 'POST', {
    kode: behovsKode,
  });
}

export function clientOpprettMarkeringHendelse(referanse: string, opprettMarkeringHendelse: OpprettMarkeringDto) {
  return clientFetch(
    `${BASE_URL}/api/behandling/${referanse}/opprett-markering-hendelse`,
    'POST',
    opprettMarkeringHendelse
  );
}

export function clientSøkPåSaksbehandler(oppgaver: number[], søketekst: string, enheter?: string[]) {
  return clientFetch<SaksbehandlerSøkRespons>(`${BASE_URL}/api/saksbehandler/finn-saksbehandler`, 'POST', {
    oppgaver: oppgaver,
    søketekst: søketekst,
    enheter,
  });
}

export function clientTildelTilSaksbehandler(oppgaver: number[], saksbehandlerIdent: string) {
  return clientFetch<TildelOppgaveRequest>(`${BASE_URL}/api/saksbehandler/tildel-oppgave`, 'POST', {
    oppgaver: oppgaver,
    saksbehandlerIdent: saksbehandlerIdent,
  });
}

export function clientHentAktivitetspliktMedTrekk(saksnummer: string) {
  return clientFetch<AktivitetspliktMedTrekkRespons>(`${BASE_URL}/api/aktivitetsplikt/trekk/${saksnummer}`, 'GET');
}

export function clientHentAlleMeldekort(saksnummer: string) {
  return clientFetch<MeldePerioderMedMEldekortResponse>(`${BASE_URL}/api/meldekort/${saksnummer}`, 'GET');
}

export function clientHentHarRegistrertTimerIMeldeperioden(
  saksnummer: string,
  meldeperiodeFom: Date,
  meldeperiodeTom: Date
) {
  const params = new URLSearchParams({
    meldeperiodeFom: formaterDatoForBackend(meldeperiodeFom),
    meldeperiodeTom: formaterDatoForBackend(meldeperiodeTom),
  });

  return clientFetch<HarRegistrertTimerResponse>(
    `${BASE_URL}/api/meldekort/${saksnummer}/har-registrert-timer?${params}`,
    'GET'
  );
}

export function clientKorrigerMeldekort(saksnummer: string, oppdaterMeldekortRequest: OppdaterMeldekortRequest) {
  return clientFetch<OppdaterMeldekortResponse>(
    `${BASE_URL}/api/meldekort/${saksnummer}`,
    'POST',
    oppdaterMeldekortRequest
  );
}

export function clientRegistrerMeldedato(saksnummer: string, registrerMeldedatoRequest: RegistrerMeldedatoRequest) {
  return clientFetch(`${BASE_URL}/api/meldekort/${saksnummer}/registrer-meldedato`, 'POST', registrerMeldedatoRequest);
}

export function clientHentAInntektRedirectUrl(saksnummer: string) {
  return clientFetch<{ redirectUrl: string }>(`${BASE_URL}/api/ainntekt`, 'POST', { saksnummer });
}

export function clientHentSakPersoninfo(saksnummer: string) {
  return clientFetch<SakPersoninfo>(`${BASE_URL}/api/sak/${saksnummer}/personinformasjon`, 'GET');
}

export function clientHentGosysOppgaver(request: FinnGosysOppgaverQueryParams) {
  return clientFetch<FinnGosysOppgaverResponse>('/oppgave/api/gosys', 'POST', request);
}

interface LeggTilYrkesskadeRequest {
  yrkesskader: {
    kilde: 'REGISTER';
    harYrkesskade: boolean;
    skadeart?: string;
    diagnose?: string;
    skadebeskrivelse?: string;
    skadedato?: string;
    vedtaksdato?: string;
  }[];
}
