import { Kø, OppgaveMedKontekst } from 'lib/types/oppgaveTypes';
import { formaterDatoForFrontend } from 'lib/utils/date';

type NySakEtterOpphørArena = OppgaveMedKontekst['nySakEtterOpphørArena'] | null;

const NY_SAK_ETTER_OPPHØR_KØ_NAVN = 'ny sak etter opphør';

/**
 * Køen gjenkjennes på navn fordi id er ulik mellom miljøer.
 * Endres navnet på køen i aap-oppgave, må det endres her også.
 */
export function erNySakEtterOpphørKø(kø: Kø | undefined): boolean {
  return kø?.navn.trim().toLowerCase() === NY_SAK_ETTER_OPPHØR_KØ_NAVN;
}

export function utledMaksdatoFraArena(nySakEtterOpphørArena: NySakEtterOpphørArena): string {
  const maksdato = nySakEtterOpphørArena?.maksdato;
  return maksdato ? formaterDatoForFrontend(maksdato) : '';
}

export function utledKravdatoFraArena(nySakEtterOpphørArena: NySakEtterOpphørArena): string {
  const kravFradato = nySakEtterOpphørArena?.kravFradato;
  return kravFradato ? formaterDatoForFrontend(kravFradato) : '';
}
