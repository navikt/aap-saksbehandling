import { Datotype, Journalpost, Journalposttype, Journalstatus, Variantformat } from 'lib/types/journalpost';
import { Dokumentkilde } from 'lib/types/types';

export const dokumentkilder: Dokumentkilde[] = [
  {
    journalpostId: '100',
    dokumentInfoId: '200',
    dokumentnavn: 'Legeerklæring',
    journalføringsdato: '2026-01-20',
  },
  {
    journalpostId: '100',
    dokumentInfoId: '201',
    dokumentnavn: 'Annen dokumentasjon',
    journalføringsdato: '2026-01-20',
  },
  {
    journalpostId: '101',
    dokumentInfoId: '200',
    dokumentnavn: 'Forespørsel om dokumentasjon',
    journalføringsdato: '2026-01-19',
  },
  {
    journalpostId: '102',
    dokumentInfoId: '202',
    dokumentnavn: 'Meldekort',
    journalføringsdato: '2026-01-18',
  },
];

export const journalposterMedDokumentkilder: Journalpost[] = ['100', '101', '102'].map((journalpostId) => ({
  journalpostId,
  journalposttype: journalpostId === '101' ? Journalposttype.U : Journalposttype.I,
  journalstatus: Journalstatus.JOURNALFOERT,
  datoOpprettet: '2026-01-01T10:00:00',
  relevanteDatoer: [
    {
      dato: `${dokumentkilder.find((kilde) => kilde.journalpostId === journalpostId)!.journalføringsdato}T12:00:00`,
      datotype: Datotype.DATO_JOURNALFOERT,
    },
  ],
  dokumenter: dokumentkilder
    .filter((kilde) => kilde.journalpostId === journalpostId)
    .map((kilde) => ({
      dokumentInfoId: kilde.dokumentInfoId,
      tittel: kilde.dokumentnavn,
      brevkode: journalpostId === '102' ? 'NAV 00-10.02' : 'L7',
      dokumentvarianter: [{ variantformat: Variantformat.ARKIV, saksbehandlerHarTilgang: true }],
    })),
}));
