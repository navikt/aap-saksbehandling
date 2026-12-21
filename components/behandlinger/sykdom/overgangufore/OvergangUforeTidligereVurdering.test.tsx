import { describe, expect, it } from 'vitest';
import { render, screen } from 'lib/test/CustomRender';
import { OvergangUforeTidligereVurdering } from 'components/behandlinger/sykdom/overgangufore/OvergangUforeTidligereVurdering';

const spørsmål = 'Har brukeren rett til AAP under behandling av krav om uføretrygd etter § 11-18?';

const visVurdering = (brukerRettPåAAP: boolean | undefined | null) =>
  render(
    <OvergangUforeTidligereVurdering
      fraDato="2026-12-15"
      begrunnelse="Begrunnelse"
      brukerHarSøktOmUføretrygd={true}
      brukerHarFåttVedtakOmUføretrygd="NEI"
      brukerRettPåAAP={brukerRettPåAAP}
    />
  );

describe('OvergangUforeTidligereVurdering', () => {
  it('viser spørsmålet om rett til AAP når svaret er ja', () => {
    visVurdering(true);
    expect(screen.getByText(spørsmål)).toBeVisible();
  });

  it('viser spørsmålet om rett til AAP når svaret er nei', () => {
    visVurdering(false);
    expect(screen.getByText(spørsmål)).toBeVisible();
  });

  it('skjuler spørsmålet om rett til AAP når svaret mangler', () => {
    visVurdering(undefined);
    expect(screen.queryByText(spørsmål)).not.toBeInTheDocument();
  });
});
