import { describe, expect, it } from 'vitest';
import { harVedtakGruppe, skalBrukeNyBeslutter } from 'lib/utils/beslutter';

describe('skalBrukeNyBeslutter', () => {
  it.each(['Førstegangsbehandling', 'Revurdering', 'Klage', 'Aktivitetsplikt', 'Aktivitetsplikt11_9'] as const)(
    'bruker ny beslutter for %s når flagget er på',
    (type) => {
      expect(skalBrukeNyBeslutter(true, type)).toBe(true);
    }
  );

  it('bruker gammel totrinnsvurdering når flagget er av', () => {
    expect(skalBrukeNyBeslutter(false, 'Klage')).toBe(false);
  });

  it('bruker gammel totrinnsvurdering for behandlingstyper utenfor whitelisten', () => {
    expect(skalBrukeNyBeslutter(true, 'Tilbakekreving')).toBe(false);
  });
});

describe('harVedtakGruppe', () => {
  it('er sann når VEDTAK-gruppen skal vises', () => {
    expect(harVedtakGruppe([{ stegGruppe: 'VEDTAK', skalVises: true }])).toBe(true);
  });

  it('er usann uten VEDTAK-gruppe, slik som i klage og aktivitetsplikt', () => {
    expect(
      harVedtakGruppe([
        { stegGruppe: 'FORMKRAV', skalVises: true },
        { stegGruppe: 'FATTE_VEDTAK', skalVises: true },
      ])
    ).toBe(false);
  });

  it('er usann når VEDTAK-gruppen ikke skal vises', () => {
    expect(harVedtakGruppe([{ stegGruppe: 'VEDTAK', skalVises: false }])).toBe(false);
  });
});
