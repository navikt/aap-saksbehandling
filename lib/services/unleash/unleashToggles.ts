export const FLAGS = [
  'BrevUtsendingsinfo',
  'ArenasakerLenkeTilVisninsklient',
  'KravSteg',
  'KravManuellVurdering',
  'VentStatusForTilbakekreving',
  'VisMigrereSakFraArenaKnapp',
  'Avslag11_27',
  'KanVurdereRefusjonIRevurdering',
  'NyFlytEtablerEgenVirksomhet',
  'PostmottakVelgTema',
  'KnappForManuellPaaminnelse',
  'MaksdatoSykepenger',
  'SeOriginalDokumentVariant',
  'VedtaksperiodeBeslutter',
  'UtenlandsoppholdBehandling',
  'VilkaarsoppsummeringForeslaaVedtak',
  'KlarTilBehandlingMarkering',
  'SimuleringStegFrontend',
] as const;

export type FlagNames = (typeof FLAGS)[number];
export type Flags = Record<FlagNames, boolean>;

export const mockedFlags: Flags = {
  BrevUtsendingsinfo: true,
  ArenasakerLenkeTilVisninsklient: true,
  KravSteg: true,
  KravManuellVurdering: true,
  VentStatusForTilbakekreving: true,
  VisMigrereSakFraArenaKnapp: true,
  Avslag11_27: true,
  KanVurdereRefusjonIRevurdering: true,
  NyFlytEtablerEgenVirksomhet: true,
  PostmottakVelgTema: false,
  KnappForManuellPaaminnelse: true,
  MaksdatoSykepenger: true,
  SeOriginalDokumentVariant: true,
  VedtaksperiodeBeslutter: true,
  UtenlandsoppholdBehandling: true,
  VilkaarsoppsummeringForeslaaVedtak: true,
  SimuleringStegFrontend: true,
  KlarTilBehandlingMarkering: true,
};
