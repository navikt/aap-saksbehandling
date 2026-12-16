import { describe, expect, it } from 'vitest';
import { finnAktivGruppeIStegviser } from 'components/steggruppeindikator/StegGruppeIndikatorAksel';

describe('finnAktivGruppeIStegviser', () => {
  it('mapper FATTE_VEDTAK til VEDTAK når FATTE_VEDTAK er skjult og VEDTAK vises', () => {
    expect(finnAktivGruppeIStegviser('FATTE_VEDTAK', ['SYKDOM', 'VEDTAK'])).toBe('VEDTAK');
  });

  it('beholder FATTE_VEDTAK når flyten ikke har VEDTAK-gruppe', () => {
    expect(finnAktivGruppeIStegviser('FATTE_VEDTAK', ['FORMKRAV', 'FATTE_VEDTAK'])).toBe('FATTE_VEDTAK');
  });

  it('beholder øvrige grupper uendret', () => {
    expect(finnAktivGruppeIStegviser('SYKDOM', ['SYKDOM', 'VEDTAK'])).toBe('SYKDOM');
  });
});
