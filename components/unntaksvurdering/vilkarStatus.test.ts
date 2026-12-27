import { describe, expect, it } from 'vitest';

import { VurderingStatus } from 'components/periodisering/VurderingStatusTag';
import { utledVilkarStatus } from 'components/unntaksvurdering/vilkarStatus';
import { JaEllerNei } from 'lib/postmottakForm';

const { Ja, Nei } = JaEllerNei;

describe('utledVilkarStatus', () => {
  it.each([
    [
      'i arbeid, nær ved å øke arbeidsevnen',
      { erIArbeid: Ja, erNærVedÅØkeArbeidsevnen: Ja, deltarPåOpplæringstiltak: Nei },
    ],
    [
      'ikke i arbeid, nær ved å komme i arbeid',
      { erIArbeid: Nei, erNærVedÅKommeIArbeid: Ja, deltarPåOpplæringstiltak: Nei },
    ],
    ['deltar på opplæringstiltak', { erIArbeid: Nei, erNærVedÅKommeIArbeid: Nei, deltarPåOpplæringstiltak: Ja }],
  ])('er oppfylt når %s', (_, svar) => {
    expect(utledVilkarStatus(svar)).toBe(VurderingStatus.Oppfylt);
  });

  it('er ikke oppfylt når begge relevante spørsmål er nei', () => {
    expect(utledVilkarStatus({ erIArbeid: Ja, erNærVedÅØkeArbeidsevnen: Nei, deltarPåOpplæringstiltak: Nei })).toBe(
      VurderingStatus.IkkeOppfylt
    );
  });

  it('ignorerer svaret på det skjulte arbeidsspørsmålet', () => {
    expect(
      utledVilkarStatus({
        erIArbeid: Nei,
        erNærVedÅØkeArbeidsevnen: Ja,
        erNærVedÅKommeIArbeid: Nei,
        deltarPåOpplæringstiltak: Nei,
      })
    ).toBe(VurderingStatus.IkkeOppfylt);
  });

  it('har ingen status før det relevante arbeidsspørsmålet er besvart', () => {
    expect(utledVilkarStatus({ erIArbeid: Ja, erNærVedÅKommeIArbeid: Nei, deltarPåOpplæringstiltak: Nei })).toBe(
      undefined
    );
  });
});
