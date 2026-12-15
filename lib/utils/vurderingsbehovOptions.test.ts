import { describe, expect, it } from 'vitest';

import { vurderingsbehovOptions } from 'lib/utils/vurderingsbehovOptions';

const verdier = (erKravEnabled: boolean, erAvslag11_27Enabled?: boolean) =>
  vurderingsbehovOptions(erKravEnabled, erAvslag11_27Enabled, true).map((option) => option.value);

describe('vurderingsbehovOptions', () => {
  it('skjuler VURDER_RETTIGHETSPERIODE og viser VURDER_KRAV når manuell kravvurdering er på', () => {
    const valg = verdier(true);
    expect(valg).toContain('VURDER_KRAV');
    expect(valg).not.toContain('VURDER_RETTIGHETSPERIODE');
  });

  it('viser VURDER_RETTIGHETSPERIODE og skjuler VURDER_KRAV når manuell kravvurdering er av', () => {
    const valg = verdier(false);
    expect(valg).toContain('VURDER_RETTIGHETSPERIODE');
    expect(valg).not.toContain('VURDER_KRAV');
  });

  it('viser VURDER_AVSLAG_11_27 bare når valget er slått på', () => {
    expect(verdier(true, true)).toContain('VURDER_AVSLAG_11_27');
    expect(verdier(true, false)).not.toContain('VURDER_AVSLAG_11_27');
    expect(verdier(true, undefined)).not.toContain('VURDER_AVSLAG_11_27');
  });
});
