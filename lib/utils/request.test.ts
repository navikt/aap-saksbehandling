import { describe, expect, test } from 'vitest';

import { BehandlingskontekstForOppgave } from 'lib/types/oppgaveTypes';

import {
  byggKelvinURL,
  erArenaAvklaringsbehov,
  erArenaOppgave,
  mineOppgaverQueryParams,
  tilpassMaksdatoSortering,
} from './request';

describe('erArenaAvklaringsbehov', () => {
  test('er sann for vurder og beslutt § 11-12', () => {
    expect(erArenaAvklaringsbehov('9101')).toBe(true);
    expect(erArenaAvklaringsbehov('9102')).toBe(true);
  });

  test('er usann for andre avklaringsbehov', () => {
    expect(erArenaAvklaringsbehov('5003')).toBe(false);
    expect(erArenaAvklaringsbehov('9083')).toBe(false);
  });
});

describe('erArenaOppgave', () => {
  test('er sann for unntaksvurdering § 11-12 fra Arena', () => {
    expect(
      erArenaOppgave({ behandlingsreferanse: 'ref', behandlingstype: 'ARENA_UNNTAK_11_12', saksnummer: '2024-12345' })
    ).toBe(true);
  });

  test('er usann for behandlinger i Kelvin', () => {
    expect(
      erArenaOppgave({ behandlingsreferanse: 'ref', behandlingstype: 'FØRSTEGANGSBEHANDLING', saksnummer: '4LDQPDS' })
    ).toBe(false);
  });
});

describe('byggKelvinURL', () => {
  const kontekst: BehandlingskontekstForOppgave = {
    behandlingsreferanse: '123e4567-e89b-12d3-a456-426614174000',
    behandlingstype: 'FØRSTEGANGSBEHANDLING',
    saksnummer: '4LDQPDS',
  };

  test('lenker til saksbehandling for behandlinger i Kelvin', () => {
    expect(byggKelvinURL(kontekst)).toBe('/saksbehandling/sak/4LDQPDS/123e4567-e89b-12d3-a456-426614174000');
  });

  test('lenker til unntaksvurdering med Arena-saksnummer og behandlingsreferanse for § 11-12-oppgaver', () => {
    const url = byggKelvinURL({ ...kontekst, behandlingstype: 'ARENA_UNNTAK_11_12', saksnummer: '2024-12345' });
    expect(url).toBe('/unntaksvurdering/2024-12345/123e4567-e89b-12d3-a456-426614174000');
  });

  test('feiler for § 11-12-oppgaver uten saksnummer', () => {
    expect(() => byggKelvinURL({ ...kontekst, behandlingstype: 'ARENA_UNNTAK_11_12', saksnummer: null })).toThrow();
  });
});

describe('mineOppgaverQueryParams', () => {
  test('tomt', () => {
    const url = mineOppgaverQueryParams({});
    expect(url).to.equal('');
  });
  test('kunpåvent, sortby og sortorder', () => {
    const url = mineOppgaverQueryParams({
      kunPaaVent: true,
      sortby: 'PERSONIDENT',
      sortorder: 'ASC',
    });
    expect(url).to.equal('kunPaaVent=true&sortby=PERSONIDENT&sortorder=ASC');
  });
});

describe('tilpassMaksdatoSortering', () => {
  test('bytter MAKSDATO_SP til MAKSDATO_ARENA i ny sak etter opphør-kø', () => {
    expect(tilpassMaksdatoSortering({ orderBy: 'MAKSDATO_SP', direction: 'descending' }, true)).toEqual({
      orderBy: 'MAKSDATO_ARENA',
      direction: 'descending',
    });
  });

  test('bytter MAKSDATO_ARENA til MAKSDATO_SP i andre køer', () => {
    expect(tilpassMaksdatoSortering({ orderBy: 'MAKSDATO_ARENA', direction: 'ascending' }, false)).toEqual({
      orderBy: 'MAKSDATO_SP',
      direction: 'ascending',
    });
  });

  test('lar annen sortering være uendret', () => {
    const sort = { orderBy: 'PERSONIDENT', direction: 'ascending' } as const;
    expect(tilpassMaksdatoSortering(sort, true)).toBe(sort);
    expect(tilpassMaksdatoSortering(undefined, true)).toBeUndefined();
  });
});
