import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Oppsummering } from 'components/totrinnsvurdering/oppsummering/Oppsummering';
import { ToTrinnsVurdering } from 'lib/types/types';
import { Behovstype } from 'lib/utils/form';

const vurderingIkkeGodkjent: ToTrinnsVurdering = {
  definisjon: Behovstype.AVKLAR_SYKDOM_KODE,
  begrunnelse: 'Dette er min begrunnelse for at jeg avslo vurderinger av sykdom',
  godkjent: false,
};

const vurderingGodkjent: ToTrinnsVurdering = {
  definisjon: Behovstype.AVKLAR_BISTANDSBEHOV_KODE,
  godkjent: true,
};

describe('Oppsummering', () => {
  it('skal ha korrekt overskrift dersom det er sendt tilbake fra beslutter', () => {
    render(<Oppsummering vurderinger={[vurderingIkkeGodkjent]} erKvalitetssikrer={false} />);
    const overskrift = screen.getByText('Siste vurderinger fra beslutter');
    expect(overskrift).toBeVisible();
  });

  it('skal ha korrekt overskrift dersom det er sendt tilbake fra kvalitetssikrer', () => {
    render(<Oppsummering vurderinger={[vurderingIkkeGodkjent]} erKvalitetssikrer={true} />);
    const overskrift = screen.getByText('Siste vurderinger fra kvalitetssikrer');
    expect(overskrift).toBeVisible();
  });

  it('skal vise korrekt vilkår basert på definisjonskode', () => {
    render(<Oppsummering vurderinger={[vurderingIkkeGodkjent]} erKvalitetssikrer={false} />);

    const label = screen.getByText('Vilkår');
    expect(label).toBeVisible();
    const link = screen.getByRole('link', {
      name: '§ 11-5 Nedsatt arbeidsevne og krav til årsakssammenheng',
    });

    expect(link).toBeVisible();
  });

  it('skal vise korrekt verdi på om vilkåret er vurdert ikke godkjent', () => {
    render(<Oppsummering vurderinger={[vurderingIkkeGodkjent]} erKvalitetssikrer={false} />);

    const label = screen.getByText('Godkjent?');
    expect(label).toBeVisible();

    const verdi = screen.getByText('Nei');
    expect(verdi).toBeVisible();
  });

  it('viser bare underkjente vilkår når noen vurderinger er godkjent', () => {
    render(<Oppsummering vurderinger={[vurderingGodkjent, vurderingIkkeGodkjent]} erKvalitetssikrer={false} />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: '§ 11-5 Nedsatt arbeidsevne og krav til årsakssammenheng' })).toBeVisible();
    expect(screen.queryByText('Ja')).not.toBeInTheDocument();
  });

  it('skal vise begrunnelse', () => {
    render(<Oppsummering vurderinger={[vurderingIkkeGodkjent]} erKvalitetssikrer={false} />);

    const label = screen.getByText('Begrunnelse');
    expect(label).toBeVisible();

    const begrunnelseVerdi = screen.getByText('Dette er min begrunnelse for at jeg avslo vurderinger av sykdom');
    expect(begrunnelseVerdi).toBeVisible();
  });
});
