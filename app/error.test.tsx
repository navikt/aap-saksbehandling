import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { faro } from '@grafana/faro-web-sdk';
import ErrorBoundary from './error';
import { ingenTilgang } from 'lib/utils/ingenTilgang';
import { logClientWarning } from 'lib/actions/actions';

vi.mock('@grafana/faro-web-sdk', () => ({
  faro: { api: { pushError: vi.fn(), pushLog: vi.fn() } },
}));
vi.mock('lib/actions/actions', () => ({ logClientWarning: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => '/saksbehandling/sak/test' }));
vi.mock('hooks/saksbehandling/BehandlingHook', () => ({
  useParamsMedType: () => ({ saksnummer: 'test', behandlingsreferanse: 'test-behandling' }),
}));

describe('tilgangsfeil', () => {
  it('viser en forståelig melding og vei tilbake uten den tekniske React-feilen', () => {
    let tilgangsfeil: Error | undefined;
    try {
      ingenTilgang();
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      tilgangsfeil = error;
    }

    if (!tilgangsfeil) throw new Error('Forventet en tilgangsfeil');
    render(<ErrorBoundary error={tilgangsfeil} />);

    expect(screen.getByRole('heading', { name: 'Mangler tilgang' })).toBeVisible();
    expect(screen.getByText('Du har ikke tilgang til sak test.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Gå tilbake til oppgavelisten' })).toHaveAttribute('href', '/');
    expect(screen.queryByText(/Minified React error/)).not.toBeInTheDocument();
    expect(faro.api.pushError).not.toHaveBeenCalled();
    expect(logClientWarning).not.toHaveBeenCalled();
  });
});
