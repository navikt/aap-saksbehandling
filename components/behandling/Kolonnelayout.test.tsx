import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Kolonnelayout } from 'components/behandling/Kolonnelayout';
import { DetaljertBehandling, SaksInfo } from 'lib/types/types';

vi.mock('components/saksbehandlingsoversikt/Saksbehandlingsoversikt', () => ({
  Saksbehandlingsoversikt: ({
    expanded,
    onExpandedChange,
  }: {
    expanded: boolean;
    onExpandedChange: (expanded: boolean) => void;
  }) => (
    <button type="button" onClick={() => onExpandedChange(!expanded)}>
      {expanded ? 'Åpen' : 'Minimert'}
    </button>
  ),
}));

const behandling: DetaljertBehandling = {
  status: 'UTREDES',
  type: 'Utenlandsopphold',
  aktivtSteg: 'VURDER_SØKNAD_UTENLANDSOPPHOLD',
  avklaringsbehov: [],
  opprettet: '2025-04-25T07:44:27.789298',
  referanse: 'behandling-ref',
  skalForberede: false,
  versjon: 1,
  vilkår: [],
  virkningstidspunkt: '2025-02-11',
  vurderingsbehovOgÅrsaker: [],
};

const lagSak = (årsakTilOpprettelse?: SaksInfo['behandlinger'][number]['årsakTilOpprettelse']): SaksInfo => ({
  behandlinger: [
    {
      erGjeldende: true,
      opprettet: '2025-04-25T07:44:27.789298',
      referanse: behandling.referanse,
      status: 'UTREDES',
      typeBehandling: 'Utenlandsopphold',
      vurderingsbehov: [],
      ...(årsakTilOpprettelse === undefined ? {} : { årsakTilOpprettelse }),
    },
  ],
  ident: '12345678901',
  periode: { fom: '2025-01-31', tom: '2026-01-31' },
  status: 'UTREDES',
  saksnummer: 'ERT2E',
  opprettetTidspunkt: '2025-04-25T07:44:27.789298',
});

const props = (sak: SaksInfo, behandlingProp = behandling) => ({
  hovedkolonneInnhold: <div>Hovedinnhold</div>,
  visTotrinnsvurdering: false,
  behandling: behandlingProp,
  sak,
  kabalKlageresultat: {
    type: 'ERROR' as const,
    status: 500,
    apiException: { message: 'Kunne ikke hente klageresultat' },
  },
  rettighetsinfo: null,
});

describe('Kolonnelayout', () => {
  it('starter minimert for automatisk opprettet utenlandsopphold', () => {
    render(<Kolonnelayout {...props(lagSak('SØKNAD_UTENLANDSOPPHOLD'))} />);

    expect(screen.getByRole('button', { name: 'Minimert' })).toBeVisible();
  });

  it('starter åpen for andre behandlingstyper', () => {
    const annenBehandling = { ...behandling, type: 'Førstegangsbehandling' as const };
    render(<Kolonnelayout {...props(lagSak('SØKNAD'), annenBehandling)} />);

    expect(screen.getByRole('button', { name: 'Åpen' })).toBeVisible();
  });

  it('lar brukeren åpne og lukke oversikten', () => {
    render(<Kolonnelayout {...props(lagSak('SØKNAD_UTENLANDSOPPHOLD'))} />);

    fireEvent.click(screen.getByRole('button', { name: 'Minimert' }));
    expect(screen.getByRole('button', { name: 'Åpen' })).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Åpen' }));
    expect(screen.getByRole('button', { name: 'Minimert' })).toBeVisible();
  });

  it('beholder brukerens valg ved rerender', () => {
    const { rerender } = render(<Kolonnelayout {...props(lagSak('SØKNAD_UTENLANDSOPPHOLD'))} />);

    rerender(<Kolonnelayout {...props(lagSak('MANUELL_OPPRETTELSE'))} />);
    expect(screen.getByRole('button', { name: 'Minimert' })).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Minimert' }));
    rerender(<Kolonnelayout {...props(lagSak('SØKNAD_UTENLANDSOPPHOLD'))} />);

    expect(screen.getByRole('button', { name: 'Åpen' })).toBeVisible();
  });
});
