import { render, screen } from 'lib/test/CustomRender';
import { describe, expect, it, vi } from 'vitest';
import { AvbruttPåminnelseDto } from 'lib/types/behandlerdialog';
import { AvbruttPåminnelseDialogboble } from './AvbruttPåminnelseDialogboble';

describe('AvbruttPåminnelseDialogboble', () => {
  it('viser feltene og knappen for å gjenoppta påminnelsen', () => {
    const melding: AvbruttPåminnelseDto = {
      avbruttAv: 'Saksbehandler',
      avbruttTidspunkt: '2026-11-10T12:00:00',
      behandlingsReferanse: '456',
      bestillingId: '123',
      navnBehandler: 'Behandler',
      tidspunktOpprinneligForespørsel: '2026-11-09T12:00:00',
    };

    render(<AvbruttPåminnelseDialogboble melding={melding} refetchDialogmeldinger={vi.fn()} />);

    expect(screen.getByText('Saksbehandler')).toBeVisible();
    expect(screen.getByText('10. november 2026')).toBeVisible();
    expect(screen.getByText('Påminnelse avbrutt')).toBeVisible();
    expect(screen.getByText('Gjelder forespørsel sendt 9. november 2026 til Behandler')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Gjenoppta påminnelse' })).toBeVisible();
  });
});
