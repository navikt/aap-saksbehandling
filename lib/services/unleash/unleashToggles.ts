export const FLAGS = [
  'BrevUtsendingsinfo',
  'BrevOversikt',
  'ArenasakerLenkeTilVisninsklient',
  'KravSteg',
  'KravManuellVurdering',
  'VisMigrereSakFraArenaKnapp',
  'KanVurdereRefusjonIRevurdering',
  'NyFlytEtablerEgenVirksomhet',
  'PostmottakVelgTema',
  'SeOriginalDokumentVariant',
  'VedtaksperiodeBeslutter',
  'UtenlandsoppholdBehandling',
  'NyBeslutterKomponent',
  'VilkaarsoppsummeringForeslaaVedtak',
  'KlarTilBehandlingMarkering',
  'SimuleringStegFrontend',
] as const;

export type FlagNames = (typeof FLAGS)[number];
export type Flags = Record<FlagNames, boolean>;

export const mockedFlags: Flags = {
  BrevUtsendingsinfo: true,
  BrevOversikt: true,
  ArenasakerLenkeTilVisninsklient: true,
  KravSteg: true,
  KravManuellVurdering: true,
  VisMigrereSakFraArenaKnapp: true,
  KanVurdereRefusjonIRevurdering: true,
  NyFlytEtablerEgenVirksomhet: true,
  PostmottakVelgTema: false,
  SeOriginalDokumentVariant: true,
  VedtaksperiodeBeslutter: true,
  UtenlandsoppholdBehandling: true,
  VilkaarsoppsummeringForeslaaVedtak: true,
  SimuleringStegFrontend: true,
  KlarTilBehandlingMarkering: true,
  NyBeslutterKomponent: true,
};
