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

export type SøknadUtenlandsoppholdForm = {
  utfall?: SøknadUtenlandsoppholdUtfall;
  godkjente: OppholdFelt[];
  underkjente: OppholdFelt[];
  begrunnelse: string;
};

export type Periode = { fom: Date; tom: Date };

export const tomtOpphold: OppholdFelt = { land: '', fom: '', tom: '' };

/** Backend avviser opphold i en liste som utfallet ikke åpner for. Bare delvis godkjenning har begge listene. */
export function harGodkjente(utfall?: SøknadUtenlandsoppholdUtfall): boolean {
  return utfall === 'GODKJENT' || utfall === 'DELVIS_GODKJENT';
}

export function harUnderkjente(utfall?: SøknadUtenlandsoppholdUtfall): boolean {
  return utfall === 'UNDERKJENT' || utfall === 'DELVIS_GODKJENT';
}

/** Opphold i en liste som er skjult for valgt utfall, regnes ikke med og sendes ikke inn. */
export function aktiveOpphold(
  form: SøknadUtenlandsoppholdForm
): Pick<SøknadUtenlandsoppholdForm, 'godkjente' | 'underkjente'> {
  return {
    godkjente: harGodkjente(form.utfall) ? (form.godkjente ?? []) : [],
    underkjente: harUnderkjente(form.utfall) ? (form.underkjente ?? []) : [],
  };
}

export function validerUtfall(form: SøknadUtenlandsoppholdForm): string | undefined {
  if (!form.utfall) {
    return 'Du må velge om oppholdet er godkjent';
  }
  if (form.utfall === 'DELVIS_GODKJENT' && (form.godkjente.length === 0 || form.underkjente.length === 0)) {
    return 'Ved delvis godkjenning må du registrere minst ett godkjent og ett ikke godkjent opphold';
  }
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
  const tilFelt = (opphold: UtenlandsoppholdResponse): OppholdFelt => ({
    land: opphold.land,
    fom: formaterDatoForFrontend(opphold.fom),
    tom: formaterDatoForFrontend(opphold.tom),
  });
  return {
    utfall: grunnlag.begrunnelse?.utfall,
    godkjente: grunnlag.nyeGodkjente.map(tilFelt),
    underkjente: grunnlag.nyeUnderkjente.map(tilFelt),
    begrunnelse: grunnlag.begrunnelse?.begrunnelse ?? '',
  };
}

export function mapFeltTilDto(felt: OppholdFelt): UtenlandsoppholdDto {
  return {
    land: felt.land,
    fom: formaterDatoForBackend(parseDatoFraDatePicker(felt.fom)!),
    tom: formaterDatoForBackend(parseDatoFraDatePicker(felt.tom)!),
  };
}
