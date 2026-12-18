import { components, paths } from './postmottakSchema';
import type { RequestBody, ResponseBody } from './openapi';

export type OpprettPostmottakBehandlingRequest = RequestOfPost<'/api/behandling'>;
export type OpprettPostmottakBehandlingResponse = ResponseOfPost<'/api/behandling'>;
export type PostmottakBehandlingsliste = ResponseOfGet<'/test/hentAlleBehandlinger'>;
export type FinnBehandlingerRequest = RequestOfPost<'/api/alle-behandlinger'>;

export type DetaljertBehandlingDto = components['schemas']['no.nav.aap.postmottak.api.flyt.DetaljertBehandlingDto'];
export type BehandlingFlytOgTilstand =
  components['schemas']['no.nav.aap.postmottak.api.flyt.BehandlingFlytOgTilstandDto'];

export type FlytGruppe = components['schemas']['no.nav.aap.postmottak.api.flyt.FlytGruppe'];
export type Under18Grunnlag = components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.under18.Under18Grunnlag'];
export type ForeldreansvarDto = ResponseOfGet<'/api/behandling/{referanse}/grunnlag/under18/foreldreansvar'>[number];
export type Under18Løsning =
  | components['schemas']['no.nav.aap.postmottak.avklaringsbehov.løsning.AvklarUnder18SøknadLøsning']
  | components['schemas']['no.nav.aap.postmottak.avklaringsbehov.løsning.AvklarUnder18SamtykkeLøsning'];
export type FlytProsessering = components['schemas']['no.nav.aap.postmottak.api.flyt.Prosessering'];

export type StegGruppe = components['schemas']['no.nav.aap.postmottak.api.flyt.FlytGruppe']['stegGruppe'];

export type StegType = components['schemas']['no.nav.aap.postmottak.api.flyt.FlytSteg']['stegType'];

export type Losninger =
  components['schemas']['no.nav.aap.postmottak.api.flyt.L\u00F8sAvklaringsbehovP\u00E5Behandling']['behov'];

export type LøsAvklaringsbehovPåBehandling<B extends Losninger = Losninger> = Omit<
  components['schemas']['no.nav.aap.postmottak.api.flyt.L\u00F8sAvklaringsbehovP\u00E5Behandling'],
  'behov'
> & { behov: B };

export type AvklarOverleveringLøsing =
  components['schemas']['no.nav.aap.postmottak.avklaringsbehov.l\u00F8sning.AvklarOverleveringL\u00F8sning'];

export type AvklarSaksnummerLøsning =
  components['schemas']['no.nav.aap.postmottak.avklaringsbehov.l\u00F8sning.AvklarSaksnummerL\u00F8sning'];

export type AvklarTemaLøsning =
  components['schemas']['no.nav.aap.postmottak.avklaringsbehov.l\u00F8sning.AvklarTemaL\u00F8sning'];

export type DigitaliserDokumentLøsning =
  components['schemas']['no.nav.aap.postmottak.avklaringsbehov.l\u00F8sning.DigitaliserDokumentL\u00F8sning'];

export type SattPåVentLøsning =
  components['schemas']['no.nav.aap.postmottak.avklaringsbehov.l\u00F8sning.SattP\u00E5VentL\u00F8sning'];

export type AvklarOverleveringLøsning =
  components['schemas']['no.nav.aap.postmottak.avklaringsbehov.l\u00F8sning.AvklarOverleveringL\u00F8sning'];

export type SettPåVentRequest = components['schemas']['no.nav.aap.postmottak.api.flyt.SettP\u00E5VentRequest'];
export type PostmottakSettPåVentÅrsaker =
  components['schemas']['no.nav.aap.postmottak.api.flyt.SettP\u00E5VentRequest']['grunn'];
export type Venteinformasjon = components['schemas']['no.nav.aap.postmottak.api.flyt.Venteinformasjon'];
export type DigitaliseringsGrunnlag =
  components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.strukturering.DigitaliseringGrunnlagDto'];
export type KategoriserDokumentKategori =
  components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.strukturering.DigitaliseringvurderingDto']['kategori'];
export type JournalpostInfo =
  components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.dokument.DokumentInfoResponsDTO'];
export type Dokument = components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.dokument.DokumentDto'];
export type JournalposterRespons = ResponseOfGet<'/api/behandling/{referanse}/journalposter'>;
export type JournalpostOversikt = JournalposterRespons['journalposter'][number];

export type AvklarTemaGrunnlag =
  components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.tema.AvklarTemaGrunnlagDto'];
export type FinnSakGrunnlag = components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.sak.AvklarSakGrunnlagDto'];

export type OverleveringGrunnlag =
  components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.overlevering.OverleveringGrunnlagDto'];

export type AvsenderMottakerIdType =
  components['schemas']['no.nav.aap.postmottak.gateway.AvsenderMottakerDto']['idType'];

export type FinnBehandlingerRespons =
  components['schemas']['no.nav.aap.postmottak.api.faktagrunnlag.sak.FinnBehandlingerResponse'];

export type PostmottakBehandlingInfo = FinnBehandlingerRespons['behandlinger'][number];

export type PostmottakTypeBehandling = PostmottakBehandlingInfo['typeBehandling'];

export type UbehandletJournalpost = components['schemas']['no.nav.aap.postmottak.joarkavstemmer.UavstemtJournalpost'];

export type SimulerJournalpostHendelseRequest =
  components['schemas']['no.nav.aap.postmottak.SimulerJournalpostHendelseRequest'];

type ResponseOfGet<Url extends keyof paths> = ResponseBody<paths[Url]['get']>;
type RequestOfPost<Url extends keyof paths> = RequestBody<paths[Url]['post']>;
type ResponseOfPost<Url extends keyof paths> = ResponseBody<paths[Url]['post']>;
