import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SimuleringGrunnlag } from 'lib/types/types';
import { Simuleringsresultat } from './Simuleringsresultat';

const grunnlag: SimuleringGrunnlag = {
  perioder: [],
};

const grunnlagMedResultat: SimuleringGrunnlag = {
  perioder: [
    {
      fom: '2026-01-01',
      tom: '2026-01-14',
      utbetalinger: [
        {
          fagsystem: 'AAP',
          saksnummer: '123',
          stønadstype: 'AAP',
          utbetalesTil: 'BRUKER',
          tidligereUtbetalt: 1000,
          nyttBeløp: 2500,
          posteringer: [],
        },
        {
          fagsystem: 'AAP',
          saksnummer: '123',
          stønadstype: 'AAP',
          utbetalesTil: 'ANNEN_MOTTAKER',
          tidligereUtbetalt: 500,
          nyttBeløp: 0,
          posteringer: [],
        },
      ],
    },
    {
      fom: '2026-01-15',
      tom: '2026-01-28',
      utbetalinger: [
        {
          fagsystem: 'AAP',
          saksnummer: '123',
          stønadstype: 'AAP',
          utbetalesTil: 'BRUKER',
          tidligereUtbetalt: 4000,
          nyttBeløp: 3200,
          posteringer: [],
        },
      ],
    },
  ],
};

describe('Simuleringsresultat', () => {
  it('viser en rad pr utbetaling', () => {
    render(<Simuleringsresultat grunnlag={grunnlagMedResultat} />);

    expect(screen.getByRole('heading', { name: 'Grunnlag for utbetaling' })).toBeVisible();
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(4);

    expect(
      within(rows[1])
        .getAllByRole('cell')
        .slice(1)
        .map((cell) => cell.textContent?.replace(/\s/g, ' '))
    ).toEqual(['01.01.2026 - 14.01.2026', '1 000 kr', '2 500 kr', '1 500 kr', 'Korrigert meldekort']);
    expect(
      within(rows[2])
        .getAllByRole('cell')
        .slice(1)
        .map((cell) => cell.textContent?.replace(/\s/g, ' '))
    ).toEqual(['', '500 kr', '0 kr', '\u2212500 kr', 'Korrigert meldekort']);
    expect(
      within(rows[3])
        .getAllByRole('cell')
        .slice(1)
        .map((cell) => cell.textContent?.replace(/\s/g, ' '))
    ).toEqual(['15.01.2026 - 28.01.2026', '4 000 kr', '3 200 kr', '\u2212800 kr', 'Korrigert meldekort']);
  });

  it('summerer differanse for alle rader', () => {
    render(<Simuleringsresultat grunnlag={grunnlagMedResultat} />);

    expect(screen.getByText('Sum til utbetaling:').parentElement).toHaveTextContent('Sum til utbetaling: 1 500 kr');
    expect(screen.getByText('Sum feilutbetalt AAP:').parentElement).toHaveTextContent(
      'Sum feilutbetalt AAP: \u22121 300 kr'
    );
  });

  describe('viser feilmelding når feilstatus er satt', () => {
    it.each([
      { feilStatus: 'OK_UTEN_ENDRING', heading: 'Ingen endring' },
      { feilStatus: 'FEILET', heading: 'Noe gikk galt' },
      { feilStatus: 'UGYLDIG_REQUEST', heading: 'Noe gikk galt' },
      { feilStatus: 'UTILGJENGELIG', heading: 'Noe gikk galt' },
    ] as const)('shows "$heading" and the backend message for $feilStatus', ({ feilStatus, heading }) => {
      const feilmelding = `Message for ${feilStatus}`;

      render(<Simuleringsresultat grunnlag={{ ...grunnlag, feilStatus, feilmelding }} />);

      expect(screen.getByRole('heading', { name: heading })).toBeVisible();
      expect(screen.getByText(feilmelding)).toBeVisible();
      expect(screen.queryByRole('heading', { name: 'Grunnlag for utbetaling' })).not.toBeInTheDocument();
      expect(screen.queryByText('Sum til utbetaling:')).not.toBeInTheDocument();
      expect(screen.queryByText('Sum feilutbetalt AAP:')).not.toBeInTheDocument();
    });
  });
});
