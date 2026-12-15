import type { TypeBehandling } from 'lib/types/types';

const behandlingstyperMedNyBeslutter: TypeBehandling[] = ['Førstegangsbehandling', 'Revurdering'];

/**
 * Ny beslutterkomponent brukes bare når feature-flagget er på og behandlingen er en førstegangsbehandling eller revurdering.
 * Andre behandlingstyper, som klage og aktivitetsplikt, bruker gammel totrinnsvurdering.
 */
export function skalBrukeNyBeslutter(nyBeslutterKomponentEnabled: boolean, typeBehandling: TypeBehandling): boolean {
  return nyBeslutterKomponentEnabled && behandlingstyperMedNyBeslutter.includes(typeBehandling);
}
