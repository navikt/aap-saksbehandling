import { vedtakslengdeOverskrift } from 'components/behandlinger/vedtakslengde/vedtakslengdeTekst';
import { describe, expect, it } from 'vitest';

describe('vedtakslengdeOverskrift', () => {
  it.each([
    ['FØRSTE', 'Vedtak til og med 6. september 2027'],
    ['FORLENGET', 'Forlenget til og med 6. september 2027'],
    ['BEHOLDT', 'Sluttdato beholdt: 6. september 2027'],
    ['FORKORTET', 'Sluttdato endret til 6. september 2027'],
  ] as const)('%s', (endring, forventet) => {
    expect(vedtakslengdeOverskrift(endring, '2027-09-06')).toBe(forventet);
  });
});
