import { differenceInCalendarDays, getYear, isAfter, isBefore, max, min } from 'date-fns';
import {
  SøknadUtenlandsoppholdGrunnlag,
  SøknadUtenlandsoppholdUtfall,
  UtenlandsoppholdDto,
  UtenlandsoppholdResponse,
} from 'lib/types/types';
import { formaterDatoForBackend, formaterDatoForFrontend, parseDatoFraDatePicker, stringToDate } from 'lib/utils/date';

export const MAKS_DAGER_PER_KALENDERÅR = 28;

export type OppholdFelt = {
  land: string;
  fom: string;
  tom: string;
};

export type Oppholdsliste = 'godkjente' | 'underkjente';

/** I en manuelt opprettet behandling velger saksbehandler om det gjelder et nytt opphold eller endring av vedtatte. */
export type Årsak = 'NYTT' | 'ENDRE';

export type Resultat = 'GODKJENT' | 'UNDERKJENT';

/**
 * Endring av ett vedtatt opphold. Sendes som sletting av `opprinneligFom` og, med mindre oppholdet slettes,
 * et nytt opphold med feltene under.
 */
export type EndringFelt = OppholdFelt & {
  /** `fom` på backendformat for det vedtatte oppholdet som endres. */
  opprinneligFom: string;
  resultat: Resultat;
  slett: boolean;
};

export type VedtattOpphold = { opphold: UtenlandsoppholdResponse; godkjent: boolean };

/**
 * `godkjente` og `underkjente` er nye opphold fra søknaden eller i en manuell behandling for nytt opphold.
 * `endringer` brukes bare når årsaken er endring av vedtatte opphold.
 */
export type SøknadUtenlandsoppholdForm = {
  årsak?: Årsak;
  utfall?: SøknadUtenlandsoppholdUtfall;
  godkjente: OppholdFelt[];
  underkjente: OppholdFelt[];
  endringer: EndringFelt[];
  begrunnelse: string;
};

export type Innsending = {
  utfall: SøknadUtenlandsoppholdUtfall;
  nyeGodkjente: UtenlandsoppholdDto[];
  nyeUnderkjente: UtenlandsoppholdDto[];
  slettede: string[];
};

export type Periode = { fom: Date; tom: Date };

export const tomtOpphold: OppholdFelt = { land: '', fom: '', tom: '' };

export function erEndring(form: Pick<SøknadUtenlandsoppholdForm, 'årsak'>): boolean {
  return form.årsak === 'ENDRE';
}

/** Utfallet styrer hvilke lister som vises. Backend avviser opphold i en liste som utfallet ikke åpner for. */
export function harGodkjente(utfall?: SøknadUtenlandsoppholdUtfall): boolean {
  return utfall === 'GODKJENT' || utfall === 'DELVIS_GODKJENT';
}

export function harUnderkjente(utfall?: SøknadUtenlandsoppholdUtfall): boolean {
  return utfall === 'UNDERKJENT' || utfall === 'DELVIS_GODKJENT';
}

/** Opphold i en liste som er skjult for valgt utfall eller årsak, regnes ikke med og sendes ikke inn. */
export function aktiveOpphold(form: SøknadUtenlandsoppholdForm): Pick<SøknadUtenlandsoppholdForm, Oppholdsliste> {
  if (erEndring(form)) {
    return { godkjente: [], underkjente: [] };
  }
  return {
    godkjente: harGodkjente(form.utfall) ? (form.godkjente ?? []) : [],
    underkjente: harUnderkjente(form.utfall) ? (form.underkjente ?? []) : [],
  };
}

/** Endringer som gir et nytt opphold, altså alle som ikke slettes. */
export function aktiveEndringer(form: SøknadUtenlandsoppholdForm): EndringFelt[] {
  return erEndring(form) ? (form.endringer ?? []).filter((endring) => !endring.slett) : [];
}

export function vedtatteOppholdSortert(
  godkjente: UtenlandsoppholdResponse[],
  underkjente: UtenlandsoppholdResponse[]
): VedtattOpphold[] {
  return [
    ...godkjente.map((opphold) => ({ opphold, godkjent: true })),
    ...underkjente.map((opphold) => ({ opphold, godkjent: false })),
  ].sort((a, b) => a.opphold.fom.localeCompare(b.opphold.fom));
}

export function tilEndring({ opphold, godkjent }: VedtattOpphold): EndringFelt {
  return {
    ...tilFeltFraBackend(opphold),
    opprinneligFom: opphold.fom,
    resultat: godkjent ? 'GODKJENT' : 'UNDERKJENT',
    slett: false,
  };
}

export function validerUtfall(form: SøknadUtenlandsoppholdForm): string | undefined {
  if (!form.utfall) {
    return 'Du må velge om oppholdet er godkjent';
  }
  if (form.utfall === 'GODKJENT' && form.godkjente.length === 0) {
    return 'Du må registrere minst ett godkjent opphold';
  }
  if (form.utfall === 'UNDERKJENT' && form.underkjente.length === 0) {
    return 'Du må registrere minst ett ikke godkjent opphold';
  }
  if (form.utfall === 'DELVIS_GODKJENT' && (form.godkjente.length === 0 || form.underkjente.length === 0)) {
    return 'Ved delvis godkjenning må du registrere minst ett godkjent og ett ikke godkjent opphold';
  }
}

export function validerEndringer(form: SøknadUtenlandsoppholdForm): string | undefined {
  if ((form.endringer ?? []).length === 0) {
    return 'Du må velge minst ett tidligere opphold som skal endres';
  }
}

/** 🔴 Gjør skjemaet om til det backend forventer. Endringer blir sletting av originalen pluss ny versjon. */
export function tilInnsending(form: SøknadUtenlandsoppholdForm): Innsending {
  if (erEndring(form)) {
    const beholdte = aktiveEndringer(form);
    return {
      utfall: 'ENDRET',
      nyeGodkjente: beholdte.filter((endring) => endring.resultat === 'GODKJENT').map(mapFeltTilDto),
      nyeUnderkjente: beholdte.filter((endring) => endring.resultat === 'UNDERKJENT').map(mapFeltTilDto),
      slettede: form.endringer.map((endring) => endring.opprinneligFom),
    };
  }
  const { godkjente, underkjente } = aktiveOpphold(form);
  return {
    utfall: form.utfall!,
    nyeGodkjente: godkjente.map(mapFeltTilDto),
    nyeUnderkjente: underkjente.map(mapFeltTilDto),
    slettede: [],
  };
}

/** Fyller inn felt som mangler i mellomlagrede skjemaer fra før endring av vedtatte opphold. */
export function medStandardverdier(form: Partial<SøknadUtenlandsoppholdForm>): SøknadUtenlandsoppholdForm {
  return {
    årsak: form.årsak,
    utfall: form.utfall === 'ENDRET' ? undefined : form.utfall,
    godkjente: form.godkjente ?? [],
    underkjente: form.underkjente ?? [],
    endringer: form.endringer ?? [],
    begrunnelse: form.begrunnelse ?? '',
  };
}

/** Teller både fra og med- og til og med-dato. */
export function antallDager(periode: Periode): number {
  return differenceInCalendarDays(periode.tom, periode.fom) + 1;
}

/** Summerer dagene i periodene som faller innenfor kalenderåret. */
export function antallDagerIKalenderår(perioder: Periode[], år: number): number {
  const førsteDag = new Date(år, 0, 1);
  const sisteDag = new Date(år, 11, 31);
  return perioder.reduce((sum, periode) => {
    const fom = max([periode.fom, førsteDag]);
    const tom = min([periode.tom, sisteDag]);
    return isAfter(fom, tom) ? sum : sum + antallDager({ fom, tom });
  }, 0);
}

export function kalenderårIPerioder(perioder: Periode[]): number[] {
  const år = perioder.flatMap((periode) => {
    const fra = getYear(periode.fom);
    const til = getYear(periode.tom);
    return Array.from({ length: til - fra + 1 }, (_, i) => fra + i);
  });
  return [...new Set(år)].sort((a, b) => a - b);
}

/** Perioder som ligger kant i kant, overlapper ikke. Samme regel som i backend. */
export function overlapper(a: Periode, b: Periode): boolean {
  return !isAfter(a.fom, b.tom) && !isAfter(b.fom, a.tom);
}

/** Gir perioden hvis begge datoene er gyldige og til og med-dato ikke er før fra og med-dato. */
export function tilPeriode(felt: Pick<OppholdFelt, 'fom' | 'tom'>): Periode | undefined {
  const fom = parseDatoFraDatePicker(felt.fom);
  const tom = parseDatoFraDatePicker(felt.tom);
  if (!fom || !tom || isBefore(tom, fom)) {
    return undefined;
  }
  return { fom, tom };
}

export function tilPeriodeFraBackend(opphold: Pick<UtenlandsoppholdResponse, 'fom' | 'tom'>): Periode {
  return { fom: stringToDate(opphold.fom)!, tom: stringToDate(opphold.tom)! };
}

export function visPeriode(periode: Periode): string {
  return `${formaterDatoForFrontend(periode.fom)}–${formaterDatoForFrontend(periode.tom)}`;
}

export function mapGrunnlagTilForm(grunnlag: SøknadUtenlandsoppholdGrunnlag): SøknadUtenlandsoppholdForm {
  const utfall = grunnlag.begrunnelse?.utfall;
  const begrunnelse = grunnlag.begrunnelse?.begrunnelse ?? '';
  if (utfall === 'ENDRET') {
    return { årsak: 'ENDRE', godkjente: [], underkjente: [], endringer: endringerFraGrunnlag(grunnlag), begrunnelse };
  }
  return {
    årsak: grunnlag.kanEndreVedtatte && utfall ? 'NYTT' : undefined,
    utfall,
    godkjente: grunnlag.nyeGodkjente.map(tilFeltFraBackend),
    underkjente: grunnlag.nyeUnderkjente.map(tilFeltFraBackend),
    endringer: [],
    begrunnelse,
  };
}

/**
 * Backend lagrer ikke hvilket nytt opphold som erstatter hvilket slettet. Sortert på fom parres de i rekkefølge,
 * og slettede opphold uten erstatning vises som slettet.
 */
function endringerFraGrunnlag(grunnlag: SøknadUtenlandsoppholdGrunnlag): EndringFelt[] {
  const slettede = vedtatteOppholdSortert(grunnlag.slettedeGodkjente, grunnlag.slettedeUnderkjente);
  const nye = vedtatteOppholdSortert(grunnlag.nyeGodkjente, grunnlag.nyeUnderkjente);
  return slettede.map((slettet, i) => {
    const ny = nye[i];
    return ny ? { ...tilEndring(ny), opprinneligFom: slettet.opphold.fom } : { ...tilEndring(slettet), slett: true };
  });
}

export function tilFeltFraBackend(opphold: Pick<UtenlandsoppholdResponse, 'land' | 'fom' | 'tom'>): OppholdFelt {
  return { land: opphold.land, fom: formaterDatoForFrontend(opphold.fom), tom: formaterDatoForFrontend(opphold.tom) };
}

export function mapFeltTilDto(felt: OppholdFelt): UtenlandsoppholdDto {
  return {
    land: felt.land,
    fom: formaterDatoForBackend(parseDatoFraDatePicker(felt.fom)!),
    tom: formaterDatoForBackend(parseDatoFraDatePicker(felt.tom)!),
  };
}
