import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FlerePersonerVarsel } from './FlerePersonerVarsel';

const { mockStatus } = vi.hoisted(() => ({ mockStatus: vi.fn() }));

vi.mock('hooks/saksbehandling/useAndreApnePersoner', () => ({
  useAndreApnePersoner: mockStatus,
}));

const PERSON_REFERANSE = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

beforeEach(() => {
  mockStatus.mockReset().mockReturnValue('ingen-konflikt');
});

afterEach(cleanup);

describe('FlerePersonerVarsel', () => {
  it('viser varsel med riktig rolle og tekst ved konflikt', () => {
    mockStatus.mockReturnValue('flere-personer');

    render(<FlerePersonerVarsel personReferanse={PERSON_REFERANSE} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Flere personer er åpne');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Du har saker for ulike personer åpne i flere faner eller vinduer. Kontroller at du jobber i riktig sak.'
    );
  });

  it('viser ingenting når det ikke er konflikt', () => {
    render(<FlerePersonerVarsel personReferanse={PERSON_REFERANSE} />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('viser utilgjengelig-varsel uten personopplysninger', () => {
    mockStatus.mockReturnValue('utilgjengelig');

    render(<FlerePersonerVarsel personReferanse={PERSON_REFERANSE} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Kunne ikke kontrollere andre faner');
    expect(screen.getByRole('alert')).toHaveTextContent('Kontroller åpne faner manuelt før du fortsetter.');
    expect(screen.getByRole('alert')).not.toHaveTextContent(PERSON_REFERANSE);
  });

  it('beholder varselet montert gjennom nye renders med samme status', () => {
    mockStatus.mockReturnValue('flere-personer');
    const { rerender } = render(<FlerePersonerVarsel personReferanse={PERSON_REFERANSE} />);
    const varsel = screen.getByRole('alert');

    rerender(<FlerePersonerVarsel personReferanse={PERSON_REFERANSE} />);

    expect(screen.getByRole('alert')).toBe(varsel);
  });
});
