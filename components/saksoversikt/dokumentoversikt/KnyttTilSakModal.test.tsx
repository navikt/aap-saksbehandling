import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { KnyttTilSakModal } from './KnyttTilSakModal';
import { clientKnyttTilAnnenSak } from 'lib/dokumentClientApi';

vi.mock('lib/dokumentClientApi', () => ({
  clientKnyttTilAnnenSak: vi.fn(),
}));

const props = {
  journalpostId: 'journalpost-123',
  tema: 'SYK',
  saksnummer: 'sak-123',
  brukerIdent: 'test-bruker',
  isOpen: true,
  onClose: vi.fn(),
  onSuccess: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(clientKnyttTilAnnenSak).mockResolvedValue({ type: 'SUCCESS', data: [] });
});

describe('KnyttTilSakModal', () => {
  it('viser ikke radioknapper når tema allerede er AAP', () => {
    render(<KnyttTilSakModal {...props} tema="AAP" />);

    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('krever et aktivt temavalg før journalposten kan knyttes til saken', async () => {
    render(<KnyttTilSakModal {...props} />);

    expect(screen.getByRole('radio', { name: 'Knytt til AAP' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: `Behold nåværende tema (${props.tema})` })).not.toBeChecked();

    await userEvent.click(screen.getByRole('button', { name: 'Ja, knytt til sak' }));

    expect(await screen.findByText('Du må velge hvilket tema journalposten skal knyttes til.')).toBeInTheDocument();
    expect(clientKnyttTilAnnenSak).not.toHaveBeenCalled();
  });

  it('krever et nytt aktivt valg etter at modalen er avbrutt og åpnet igjen', async () => {
    const { rerender } = render(<KnyttTilSakModal {...props} />);

    await userEvent.click(screen.getByRole('radio', { name: 'Knytt til AAP' }));
    await userEvent.click(screen.getByRole('button', { name: 'Nei, avbryt' }));

    expect(props.onClose).toHaveBeenCalledOnce();
    expect(clientKnyttTilAnnenSak).not.toHaveBeenCalled();

    rerender(<KnyttTilSakModal {...props} isOpen={false} />);
    rerender(<KnyttTilSakModal {...props} />);

    expect(screen.getByRole('radio', { name: 'Knytt til AAP' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: `Behold nåværende tema (${props.tema})` })).not.toBeChecked();
  });

  it('beholder temavalget ved backend-feil slik at brukeren kan prøve igjen', async () => {
    vi.mocked(clientKnyttTilAnnenSak).mockResolvedValueOnce({
      type: 'ERROR',
      status: 500,
      apiException: { message: 'Testfeil' },
    });
    render(<KnyttTilSakModal {...props} />);

    await userEvent.click(screen.getByRole('radio', { name: 'Knytt til AAP' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ja, knytt til sak' }));

    expect(await screen.findByText('En ukjent feil oppsto')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Knytt til AAP' })).toBeChecked();
    expect(props.onSuccess).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Ja, knytt til sak' }));

    await waitFor(() => {
      expect(props.onSuccess).toHaveBeenCalledOnce();
    });
    expect(screen.queryByText('En ukjent feil oppsto')).not.toBeInTheDocument();
  });
});
