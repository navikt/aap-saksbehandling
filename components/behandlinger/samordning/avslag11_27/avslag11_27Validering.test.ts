import { describe, expect, it } from 'vitest';
import { Avslag11_27Grunnlag } from 'lib/types/types';
import { formaterKravSomMåAvslås } from 'components/behandlinger/samordning/avslag11_27/avslag11_27Validering';

const krav = (referanse: string, søknadsdato: string): Avslag11_27Grunnlag['krav'][number] => ({
  referanse,
  søknadsdokument: `JP-${referanse}`,
  type: 'RELEVANT_KRAV',
  søknadsdato,
  muligRettighetFra: søknadsdato,
});

const a = krav('a', '2026-01-15');
const b = krav('b', '2026-03-01');
const c = krav('c', '2026-02-01');

describe('formaterKravSomMåAvslås', () => {
  it('skriver datoene som en norsk liste', () => {
    expect(formaterKravSomMåAvslås([a])).toBe('15.01.2026');
    expect(formaterKravSomMåAvslås([a, c])).toBe('15.01.2026 og 01.02.2026');
    expect(formaterKravSomMåAvslås([a, c, b])).toBe('15.01.2026, 01.02.2026 og 01.03.2026');
  });
});
