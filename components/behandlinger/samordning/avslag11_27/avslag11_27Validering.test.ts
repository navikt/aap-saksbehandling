import { describe, expect, it } from 'vitest';
import { Avslag11_27Grunnlag } from 'lib/types/types';
import {
  finnKravSomMåAvslås,
  formaterKravSomMåAvslås,
} from 'components/behandlinger/samordning/avslag11_27/avslag11_27Validering';

const krav = (referanse: string, søknadsdato: string): Avslag11_27Grunnlag['krav'][number] => ({
  referanse,
  søknadsdokument: `JP-${referanse}`,
  type: 'RELEVANT_KRAV',
  søknadsdato,
  muligRettighetFra: søknadsdato,
});

const vedtattAvslag = (referanse: string): NonNullable<Avslag11_27Grunnlag['vedtatteVurdering']>[number] => ({
  referanse,
  begrunnelse: 'Vedtatt',
  harAnnenFullYtelse: true,
  brukersYtelse: 'SYKEPENGER',
  brukersYtelseTom: '2026-06-30',
  harSykepengegrunnlagOver2G: true,
  harArbeidsgiverSykepengerUtbetaling: true,
  skalAvslås1127: true,
});

const a = krav('a', '2026-01-15');
const b = krav('b', '2026-03-01');
const c = krav('c', '2026-02-01');

describe('finnKravSomMåAvslås (A1–A2)', () => {
  it('er tom med ett krav', () => {
    expect(finnKravSomMåAvslås({ krav: [a], vedtatteVurdering: null }, new Map())).toEqual([]);
  });

  it('krever avslag på alle krav unntatt det med senest søknadsdato, uavhengig av rekkefølgen i grunnlaget', () => {
    const resultat = finnKravSomMåAvslås({ krav: [b, a, c], vedtatteVurdering: null }, new Map());

    expect(resultat.map((k) => k.referanse)).toEqual(['a', 'c']);
  });

  it('er tom når alle krav unntatt det siste avslås i innsendte vurderinger', () => {
    const sendte = new Map([
      ['a', true],
      ['c', true],
    ]);

    expect(finnKravSomMåAvslås({ krav: [a, b, c], vedtatteVurdering: null }, sendte)).toEqual([]);
  });

  it('teller ikke et krav som avslått når innsendt vurdering ikke avslår det', () => {
    const resultat = finnKravSomMåAvslås({ krav: [a, b], vedtatteVurdering: null }, new Map([['a', false]]));

    expect(resultat.map((k) => k.referanse)).toEqual(['a']);
  });

  it('bruker vedtatt avslag når det ikke sendes en vurdering for kravet', () => {
    const grunnlag = { krav: [a, b], vedtatteVurdering: [vedtattAvslag('a')] };

    expect(finnKravSomMåAvslås(grunnlag, new Map())).toEqual([]);
  });

  it('lar en innsendt vurdering overstyre vedtatt avslag', () => {
    const grunnlag = { krav: [a, b], vedtatteVurdering: [vedtattAvslag('a')] };

    expect(finnKravSomMåAvslås(grunnlag, new Map([['a', false]])).map((k) => k.referanse)).toEqual(['a']);
  });

  it('krever ikke avslag på det siste kravet', () => {
    expect(finnKravSomMåAvslås({ krav: [a, b], vedtatteVurdering: null }, new Map([['a', true]]))).toEqual([]);
  });
});

describe('formaterKravSomMåAvslås', () => {
  it('skriver datoene som en norsk liste', () => {
    expect(formaterKravSomMåAvslås([a])).toBe('15.01.2026');
    expect(formaterKravSomMåAvslås([a, c])).toBe('15.01.2026 og 01.02.2026');
    expect(formaterKravSomMåAvslås([a, c, b])).toBe('15.01.2026, 01.02.2026 og 01.03.2026');
  });
});
