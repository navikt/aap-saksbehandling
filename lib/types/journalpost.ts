// TODO: Generere typer fra dokumentinnhenting api-kontrakt

export interface Journalpost {
  journalpostId: string;
  dokumenter: DokumentInfo[];
  tittel?: string;
  journalposttype: Journalposttype;
  journalstatus: Journalstatus;
  tema?: string;
  temanavn?: string;
  behandlingstema?: string;
  behandlingstemanavn?: string;
  sak?: JournalpostSak;
  avsenderMottaker?: AvsenderMottaker;
  datoOpprettet?: string;
  relevanteDatoer?: RelevantDato[];
}

interface JournalpostSak {
  sakstype: Sakstype;
  tema?: string;
  fagsaksystem?: string;
  fagsakId?: string;
}

enum Sakstype {
  FAGSAK = 'FAGSAK',
  GENERELL_SAK = 'GENERELL_SAK',
}

interface Dokumentvariant {
  variantformat: Variantformat;
  saksbehandlerHarTilgang: boolean;
}

export interface DokumentInfo {
  dokumentInfoId: string;
  tittel: string;
  brevkode?: string;
  dokumentvarianter: Dokumentvariant[];
}

interface AvsenderMottaker {
  id?: string;
  type?: AvsenderMottakerIdType;
  navn?: string;
}

export enum AvsenderMottakerIdType {
  FNR = 'FNR',
  ORGNR = 'ORGNR',
  HPRNR = 'HPRNR',
  UTL_ORG = 'UTL_ORG',
  NULL = 'NULL',
  UKJENT = 'UKJENT',
}

interface RelevantDato {
  dato: string;
  datotype: Datotype;
}

export enum Datotype {
  DATO_SENDT_PRINT = 'DATO_SENDT_PRINT',
  DATO_EKSPEDERT = 'DATO_EKSPEDERT',
  DATO_JOURNALFOERT = 'DATO_JOURNALFOERT',
  DATO_REGISTRERT = 'DATO_REGISTRERT',
  DATO_AVS_RETUR = 'DATO_AVS_RETUR',
  DATO_DOKUMENT = 'DATO_DOKUMENT',
  DATO_LEST = 'DATO_LEST',
}

export enum Variantformat {
  ARKIV = 'ARKIV',
  FULLVERSJON = 'FULLVERSJON',
  PRODUKSJON = 'PRODUKSJON',
  PRODUKSJON_DLF = 'PRODUKSJON_DLF',
  SLADDET = 'SLADDET',
  ORIGINAL = 'ORIGINAL',
}

export enum Journalposttype {
  I = 'I',
  U = 'U',
  N = 'N',
}

export enum Journalstatus {
  MOTTATT = 'MOTTATT',
  JOURNALFOERT = 'JOURNALFOERT', // Kun inngående journalposter (journalposttype = I)
  FERDIGSTILT = 'FERDIGSTILT', // Kun utgående journalposter (journalposttype = U)
  EKSPEDERT = 'EKSPEDERT',
  UNDER_ARBEID = 'UNDER_ARBEID',
  FEILREGISTRERT = 'FEILREGISTRERT',
  UTGAAR = 'UTGAAR',
  AVBRUTT = 'AVBRUTT',
  UKJENT_BRUKER = 'UKJENT_BRUKER',
  RESERVERT = 'RESERVERT',
  OPPLASTING_DOKUMENT = 'OPPLASTING_DOKUMENT',
  UKJENT = 'UKJENT',
}

export const Tema: Record<string, string> = {
  AAP: 'Arbeidsavklaringspenger',
  AGR: 'Ajourhold - grunnopplysninger',
  AKT: 'Aktivitetsplan med dialoger',
  BAR: 'Barnetrygd',
  ENF: 'Enslig mor eller far',
  EYB: 'Etterlatteytelser barnepensjon',
  EYO: 'Etterlatteytelser omstilingsstønad',
  FEI: 'Feilutbetaling',
  FOR: 'Foreldre- og svangerskapspenger',
  FUL: 'Fullmakt',
  GEN: 'Generell',
  IND: 'Tiltakspenger',
  MED: 'Medlemskap',
  OMS: 'Omsorgspenger, pleiepenger og opplæringspenger',
  OPP: 'Oppfølging',
  PER: 'Permittering og masseoppsigelser',
  SAP: 'Sanksjon - person',
  STO: 'Regnskap',
  SYK: 'Sykepenger',
  SYM: 'Sykmelding',
  TIL: 'Tiltak',
  TRK: 'Trekkhåndtering',
  TRY: 'Trygdeavgift',
  TSO: 'Tilleggsstønad',
  TSR: 'Tilleggsstønad - arbeidssøkere',
  UFM: 'Unntak fra medlemskap',
  UFO: 'Uføretrygd',
  YRK: 'Yrkesskade og menerstatning',
};

export interface HentUtsendingsinfoResponse {
  utsendingsinfo?: Utsendingsinfo;
}

export interface Utsendingsinfo {
  varselSendt?: {
    type?: string;
    varslingstidspunkt?: string;
  }[];
  // Mappes hvis Journalpost.utsendingskanal er S (sentral utskrift)
  fysiskpostSendt?: {
    adressetekstKonvolutt?: string;
  };
  // Mappes hvis Journalpost.utsendingskanal er SDP (sikker digital postkasse)
  digitalpostSendt?: {
    adresse?: string;
  };
}
