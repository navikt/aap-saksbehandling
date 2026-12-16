import type { StegGruppe, TypeBehandling } from 'lib/types/types';

const behandlingstyperMedNyBeslutter: TypeBehandling[] = [
  'Førstegangsbehandling',
  'Revurdering',
  'Klage',
  'Aktivitetsplikt',
  'Aktivitetsplikt11_9',
];

/**
 * Ny beslutterkomponent brukes bare når feature-flagget er på og behandlingstypen støtter den.
 * Andre behandlingstyper bruker gammel totrinnsvurdering.
 */
export function skalBrukeNyBeslutter(nyBeslutterKomponentEnabled: boolean, typeBehandling: TypeBehandling): boolean {
  return nyBeslutterKomponentEnabled && behandlingstyperMedNyBeslutter.includes(typeBehandling);
}

/**
 * Klage og aktivitetsplikt har ingen VEDTAK-gruppe, så beslutter må da vises som et eget FATTE_VEDTAK-steg.
 */
export function harVedtakGruppe(flyt: { stegGruppe: StegGruppe; skalVises: boolean }[]): boolean {
  console.log(flyt)
  return flyt.some((gruppe) => gruppe.stegGruppe === 'VEDTAK' && gruppe.skalVises);
}
