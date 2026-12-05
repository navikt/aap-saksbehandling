import { describe, expect, test } from 'vitest';
import { Kø } from 'lib/types/oppgaveTypes';
import { erNySakEtterOpphørKø, utledKravdatoFraArena, utledMaksdatoFraArena } from 'lib/utils/nysaketteropphør';

const lagKø = (navn: string): Kø => ({
  id: 19,
  navn,
  beskrivelse: '',
  type: 'GENERELL',
  inneholderTilbakekreving: false,
});

describe('erNySakEtterOpphørKø', () => {
  test('gjenkjenner køen på navn', () => {
    expect(erNySakEtterOpphørKø(lagKø('Ny sak etter opphør'))).toBe(true);
    expect(erNySakEtterOpphørKø(lagKø(' ny sak etter OPPHØR '))).toBe(true);
  });

  test('returnerer false for andre køer og når kø mangler', () => {
    expect(erNySakEtterOpphørKø(lagKø('Sykepenger'))).toBe(false);
    expect(erNySakEtterOpphørKø(undefined)).toBe(false);
  });
});

describe('utledMaksdatoFraArena', () => {
  test('formaterer maksdato fra Arena', () => {
    expect(utledMaksdatoFraArena({ erKantIKant: true, maksdato: '2026-01-02', kravFradato: null })).toBe('02.01.2026');
  });

  test('returnerer tom streng når nySakEtterOpphørArena mangler', () => {
    expect(utledMaksdatoFraArena(undefined)).toBe('');
    expect(utledMaksdatoFraArena(null)).toBe('');
  });
});

describe('utledKravdatoFraArena', () => {
  test('formaterer kravFradato fra Arena', () => {
    expect(utledKravdatoFraArena({ erKantIKant: true, maksdato: '2026-01-02', kravFradato: '2026-01-05' })).toBe(
      '05.01.2026'
    );
  });

  test('returnerer tom streng når kravFradato eller nySakEtterOpphørArena mangler', () => {
    expect(utledKravdatoFraArena({ erKantIKant: true, maksdato: '2026-01-02', kravFradato: null })).toBe('');
    expect(utledKravdatoFraArena(undefined)).toBe('');
  });
});
