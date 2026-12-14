import { KravGrunnlag } from 'lib/types/types';
import { formaterDatoForBackend, formaterDatoForFrontend, parseDatoFraDatePicker } from 'lib/utils/date';
import { JaEllerNei } from 'lib/utils/form';
import {
  finnMigrertKrav,
  fyllInnManglendeSøknadsdato,
  getKravVurderingerForSøknad,
  harAvslag11_27,
  KravVurderingFormFields,
} from 'components/behandlinger/krav/vurderKravUtils';

/**
 * Tidlig tilbakemelding før innsending for to enkle regler som bare avhenger av skjemaets egen tilstand:
 *  - K1 speiler KravValidering.validerRelevanteKrav i behandlingsflyt
 *  - K3 speiler KravValidering.validerUlikSøknadsdato i behandlingsflyt
 *
 * Backend er fasit. En regel her må aldri være strengere enn backend. De øvrige reglene (K2 og K4) valideres bare i
 * backend, og meldingen vises i feilvarselet etter innsending. Se docs/flere-krav-11-27-validering.md.
 */

export interface RelevantKravIUtkast {
  referanse: string;
  /** ISO-dato (yyyy-MM-dd) */
  søknadsdato: string;
  harAvslag11_27: boolean;
}

export interface KravUtkast {
  relevanteKrav: RelevantKravIUtkast[];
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

  for (const kilde of kilder) {
    const utkastFelter = vurderinger[kilde.referanse];
    if (!utkastFelter || !utkastFelter.skalVurderesForNyEllerGjenopptattAAPRettighet) continue;
    const felter = fyllInnManglendeSøknadsdato(grunnlag, utkastFelter);

    const erRelevantKrav = felter.skalVurderesForNyEllerGjenopptattAAPRettighet === JaEllerNei.Ja;
    const søknadsdato = erRelevantKrav ? tilIsoDato(felter.søknadsdatoDato) : undefined;
    if (!erRelevantKrav || !søknadsdato) continue;

    relevanteKrav.push({ referanse: kilde.referanse, søknadsdato, harAvslag11_27: kilde.harAvslag11_27 });
  }

  return { relevanteKrav, harVurderinger: kilder.length > 0 || grunnlag.søknader.length > 0 };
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
  const { relevanteKrav } = utkast;

  // K1
  if (relevanteKrav.length === 0 && utkast.harVurderinger) {
    feil.push({ name: 'kravvurdering', message: 'Saken må ha minst ett relevant krav.' });
  }

  // K3 gjelder ikke saker med migrert krav.
  if (harMigrertKrav || finnMigrertKrav(grunnlag.gjeldendeVurderinger)) return feil;

  // K3
  const sortert = sorterPåSøknadsdato(relevanteKrav);
  sortert.slice(1).forEach((neste, i) => {
    if (sortert[i].søknadsdato === neste.søknadsdato) {
      feil.push({
        name: `vurderinger.${neste.referanse}.søknadsdatoDato`,
        message: `To relevante krav kan ikke ha samme søknadsdato (${formaterDatoForFrontend(neste.søknadsdato)}).`,
      });
    }
  });

  return feil;
}
