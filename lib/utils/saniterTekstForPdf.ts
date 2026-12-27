export const saniterTekstForPdf = (tekst: string): string => {
  return (
    tekst
      // Fjerner emojier i området U+1F600–U+1F6FF, men ikke alle emojier.
      .replace(/[\u{1F600}-\u{1F6FF}]/gu, '')
      // Fjerner privatbrukstegn i BMP (U+E000–U+F8FF), som krever en tilpasset font.
      .replace(/[\uE000-\uF8FF]/g, '')
      // Fjerner kontrolltegn, men beholder tabulator (\t) og linjeskift (\n og \r).
      // eslint-disable-next-line no-control-regex -- Kontrolltegnene skal fjernes.
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
      // Fjerner U+FFFE og U+FFFF, som er ugyldige i XML 1.0.
      .replace(/[\uFFFE\uFFFF]/g, '')
      // Fjerner isolerte UTF-16-surrogater. u-flagget bevarer gyldige tegnpar.
      .replace(/[\uD800-\uDFFF]/gu, '')
  );
};
