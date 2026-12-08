import { describe, expect, it } from 'vitest';
import { erGyldigString, lesPersonfanemelding } from './personfanemeldinger';

const tabId = 'c70486f8-45d7-4aeb-9623-27bb67cc9238';
const personReferanse = '343091a7-93ab-47be-8946-1872555ba8e1';

describe('personfanemeldinger', () => {
  it.each(['hello', 'state'] as const)('leser %s med normaliserte referanser', (type) => {
    expect(
      lesPersonfanemelding({
        v: 1,
        type,
        tabId: tabId.toUpperCase(),
        personReferanse: personReferanse.toUpperCase(),
      })
    ).toEqual({ v: 1, type, tabId, personReferanse });
  });

  it('leser beskjed om at en fane forlater kanalen', () => {
    expect(lesPersonfanemelding({ v: 1, type: 'leave', tabId })).toEqual({ v: 1, type: 'leave', tabId });
  });

  it.each([
    null,
    [],
    'hello',
    {},
    { v: 2, type: 'state', tabId, personReferanse },
    { v: 1, type: 'ukjent', tabId, personReferanse },
    { v: 1, type: 'state', tabId },
    { v: 1, type: 'state', tabId: 'annen-fane', personReferanse },
    { v: 1, type: 'state', tabId, personReferanse: '123' },
    { v: 1, type: 'hello', tabId, personReferanse: null },
    { v: 1, type: 'leave', tabId, personReferanse },
    { v: 1, type: 'state', tabId, personReferanse, ekstra: 'skal ikke mottas' },
  ])('forkaster ugyldig eller uventet meldingsinnhold (%#)', (melding) => {
    expect(lesPersonfanemelding(melding)).toBeNull();
  });

  it.each(['123', '', '00000000-0000-0000-0000-000000000000', null, undefined])(
    'avviser ugyldig personreferanse (%#)',
    (referanse) => {
      expect(erGyldigString(referanse)).toBe(false);
    }
  );
});
