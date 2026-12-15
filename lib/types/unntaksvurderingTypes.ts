// Typer for aap-unntaksvurdering (§ 11-12). Speiler DTO-ene i Vurdering1112Routes.kt.

export type Vurdering1112Status = 'ÅPEN' | 'TIL_BESLUTNING' | 'SENDT_TILBAKE' | 'BESLUTTET' | 'AVSLUTTET';

/** `navn` er null når PDL ikke kjenner personen. */
export interface Person1112 {
  fødselsnummer: string;
  navn: string | null;
}

export interface Vurdering1112 {
  behandlingId: string;
  arenasaksnummer: string;
  status: Vurdering1112Status;
  opprettetTid: string;
  /** Bare satt for saksbehandlere med tilgang til personen. */
  person: Person1112 | null;
  handlinger: { kanVurdere: boolean; kanBeslutte: boolean } | null;
  tilbakesending: { kommentar: string | null; sendtAv: string; tidspunkt: string } | null;
}

export interface BehandlingOversikt1112 {
  behandlingId: string;
  status: Vurdering1112Status;
  opprettetTid: string;
}

/** Behandlingene på en arenasak, eldste først. */
export interface Behandlinger1112 {
  arenasaksnummer: string;
  person: Person1112;
  behandlinger: BehandlingOversikt1112[];
}

/** `ansattnavn` og `enhetsnavn` er null når oppslaget i NOM eller Norg2 feiler, og for automatiske vurderinger fra Kelvin. */
export interface VurdertAv1112 {
  ident: string;
  /** yyyy-MM-dd */
  dato: string;
  ansattnavn: string | null;
  enhetsnavn: string | null;
}

export interface Sporing {
  vurdertAv: VurdertAv1112;
  besluttetAv: VurdertAv1112 | null;
}

export type Relevans1112 = 'JA' | 'NEI_TILBAKE_I_ARBEID' | 'NEI_VURDERES_FOR_UFØRE' | 'NEI_AVKLART_TIL_ARBEID';

export interface RelevansGrunnlag {
  vurdering: { relevans: Relevans1112; begrunnelse: string | null; sporing: Sporing } | null;
}

export interface LagreRelevansRequest {
  relevans: Relevans1112;
  begrunnelse: string | null;
}

export type BegrunnelseTilBrev =
  'ER_I_ARBEID_OG_SKAL_ØKE' | 'NÆR_Å_SKAFFE_ARBEID' | 'OPPLÆRINGSTILTAK' | 'ER_IKKE_NÆR_ARBEID' | 'ANNET';

export interface LagreVilkarRequest {
  vilkårsvurdering: string;
  erIArbeid: boolean;
  /** Bare besvart når erIArbeid er true */
  erNærVedÅØkeArbeidsevnen: boolean | null;
  /** Bare besvart når erIArbeid er false */
  erNærVedÅKommeIArbeid: boolean | null;
  deltarPåOpplæringstiltak: boolean;
  /** yyyy-MM-dd */
  opplæringstiltakSluttdato: string | null;
  begrunnelseTilBrev: BegrunnelseTilBrev;
  brevtekst: string;
}

export interface VilkarGrunnlag {
  vurdering: (LagreVilkarRequest & { sporing: Sporing }) | null;
}

export type Beslutningsutfall = 'GODKJENT' | 'SENDT_TILBAKE';

export interface BesluttRequest {
  utfall: Beslutningsutfall;
  kommentar: string | null;
}
