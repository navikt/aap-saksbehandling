import { KravGrunnlag } from 'lib/types/types';
import { formaterDatoForBackend, formaterDatoForFrontend, parseDatoFraDatePicker } from 'lib/utils/date';
import { JaEllerNei, MuligRettFraTilbakedateresValg } from 'lib/utils/form';
import {
  finnMigrertKrav,
  fyllInnManglendeSøknadsdato,
  getKravVurderingerForSøknad,
  harAvslag11_27,
  KravVurderingFormFields,
} from 'components/behandlinger/krav/vurderKravUtils';

/**
 * Speiler reglene K1–K4 i KravValidering i behandlingsflyt. Backend er fasit. Dette gir bare tidlig og tydelig
 * tilbakemelding før innsending.
 */

export interface RelevantKravIUtkast {
  referanse: string;
  /** ISO-dato (yyyy-MM-dd) */
  søknadsdato: string;
  /** ISO-dato (yyyy-MM-dd) */
  muligRettFra: string;
  harAvslag11_27: boolean;
}

interface SøknadIUtkast {
  referanse: string;
  /** ISO-dato (yyyy-MM-dd) */
  dato: string;
  erRelevantKrav: boolean;
}

export interface KravUtkast {
  relevanteKrav: RelevantKravIUtkast[];
  søknader: SøknadIUtkast[];
  harVurderinger: boolean;
}

export interface KravValideringsfeil {
  /** Id på feltet feilen hører til, brukt som lenke i feiloppsummeringen. */
  name: string;
  message: string;
}

function tilIsoDato(dato: string): string | undefined {
  const parsed = parseDatoFraDatePicker(dato);
  return parsed ? formaterDatoForBackend(parsed) : undefined;
}

/**
 * Bygger kravene slik de blir seende ut etter innsending: hver vurdering i grunnlaget, med verdiene fra skjemaet,
 * pluss søknader uten vurdering som saksbehandler har tatt stilling til. Søknader uten svar regnes ikke med,
 * som i backend.
 */
export function byggKravUtkast(
  grunnlag: KravGrunnlag,
  vurderinger: Record<string, KravVurderingFormFields>
): KravUtkast {
  const gjeldende = getKravVurderingerForSøknad(grunnlag.gjeldendeVurderinger);
  const kilder = [
    ...gjeldende.map((v) => ({
      referanse: v.referanse,
      journalpostId: v.journalpostId.identifikator,
      harAvslag11_27: harAvslag11_27(v),
    })),
    ...grunnlag.søknaderUtenKravvurdering.map((s) => ({
      referanse: s.journalpostId.identifikator,
      journalpostId: s.journalpostId.identifikator,
      harAvslag11_27: false,
    })),
  ];

  const relevanteKrav: RelevantKravIUtkast[] = [];
  const vurdertePerJournalpost = new Map<string, { erRelevantKrav: boolean; søknadsdato?: string }>();

  for (const kilde of kilder) {
    const utkastFelter = vurderinger[kilde.referanse];
    if (!utkastFelter || !utkastFelter.skalVurderesForNyEllerGjenopptattAAPRettighet) continue;
    const felter = fyllInnManglendeSøknadsdato(grunnlag, utkastFelter);

    const erRelevantKrav = felter.skalVurderesForNyEllerGjenopptattAAPRettighet === JaEllerNei.Ja;
    const søknadsdato = erRelevantKrav ? tilIsoDato(felter.søknadsdatoDato) : undefined;
    vurdertePerJournalpost.set(kilde.journalpostId, { erRelevantKrav, søknadsdato });
    if (!erRelevantKrav || !søknadsdato) continue;
    const overstyrtMuligRettFra =
      felter.muligRettFraTilbakedateres !== MuligRettFraTilbakedateresValg.Nei && felter.overstyrDato
        ? tilIsoDato(felter.overstyrDato)
        : undefined;

    relevanteKrav.push({
      referanse: kilde.referanse,
      søknadsdato,
      muligRettFra: overstyrtMuligRettFra ?? søknadsdato,
      harAvslag11_27: kilde.harAvslag11_27,
    });
  }

  const søknader: SøknadIUtkast[] = grunnlag.søknader.flatMap((søknad) => {
    const journalpostId = søknad.journalpostId.identifikator;
    const vurdering = vurdertePerJournalpost.get(journalpostId);
    if (!vurdering) return [];

    // Relevante krav bruker kravets søknadsdato, alle andre bruker datoen søknaden ble mottatt.
    const dato =
      vurdering.erRelevantKrav && vurdering.søknadsdato ? vurdering.søknadsdato : søknad.mottattTidspunkt.slice(0, 10);
    return [{ referanse: journalpostId, dato, erRelevantKrav: vurdering.erRelevantKrav }];
  });

  return { relevanteKrav, søknader, harVurderinger: kilder.length > 0 || grunnlag.søknader.length > 0 };
}

function sorterPåSøknadsdato(krav: RelevantKravIUtkast[]) {
  return [...krav].sort((a, b) => a.søknadsdato.localeCompare(b.søknadsdato));
}

/** Kravene som må få avslag etter § 11-27: alle uten avslag unntatt det med senest søknadsdato. */
export function finnKravSomMåAvslås(relevanteKrav: RelevantKravIUtkast[]): RelevantKravIUtkast[] {
  return sorterPåSøknadsdato(relevanteKrav.filter((k) => !k.harAvslag11_27)).slice(0, -1);
}

export function validerKrav(
  grunnlag: KravGrunnlag,
  utkast: KravUtkast,
  harMigrertKrav: boolean
): KravValideringsfeil[] {
  const feil: KravValideringsfeil[] = [];
  const { relevanteKrav, søknader } = utkast;

  // K1
  if (relevanteKrav.length === 0 && utkast.harVurderinger) {
    feil.push({ name: 'kravvurdering', message: 'Saken må ha minst ett relevant krav.' });
  }

  // K2–K4 gjelder ikke saker med migrert krav.
  if (harMigrertKrav || finnMigrertKrav(grunnlag.gjeldendeVurderinger)) return feil;

  // K2
  const tidligsteDato = søknader.map((s) => s.dato).sort()[0];
  if (tidligsteDato && !søknader.some((s) => s.dato === tidligsteDato && s.erRelevantKrav)) {
    const tidligste = søknader.find((s) => s.dato === tidligsteDato)!;
    feil.push({
      name: `vurderinger.${tidligste.referanse}.skalVurderesForNyEllerGjenopptattAAPRettighet`,
      message: 'Søknaden med tidligst søknadsdato kan ikke være en tilleggsopplysning.',
    });
  }

  // K3 og K4
  const sortert = sorterPåSøknadsdato(relevanteKrav);
  sortert.slice(1).forEach((neste, i) => {
    const forrige = sortert[i];
    if (forrige.søknadsdato === neste.søknadsdato) {
      feil.push({
        name: `vurderinger.${neste.referanse}.søknadsdatoDato`,
        message: `To relevante krav kan ikke ha samme søknadsdato (${formaterDatoForFrontend(neste.søknadsdato)}).`,
      });
    } else if (neste.muligRettFra <= forrige.muligRettFra) {
      feil.push({
        name: `vurderinger.${neste.referanse}.overstyrDato`,
        message:
          `«Mulig rett fra» for kravet med søknadsdato ${formaterDatoForFrontend(neste.søknadsdato)} må være ` +
          `senere enn «mulig rett fra» for kravet med søknadsdato ${formaterDatoForFrontend(forrige.søknadsdato)}. ` +
          'Vurder sjuende ledd likt for begge kravene, eller ikke for noen av dem.',
      });
    }
  });

  return feil;
}
