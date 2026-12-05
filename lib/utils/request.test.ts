import { describe, expect, test } from 'vitest';

import { mineOppgaverQueryParams, tilpassMaksdatoSortering } from './request';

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
