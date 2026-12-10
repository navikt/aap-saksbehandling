import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Under18Grunnlag } from 'lib/types/postmottakTypes';
import { Under18Journalposter } from './Under18Journalposter';

vi.mock('context/postmottak/JournalposterContext', () => ({
  useJournalposter: () => ({
    behandlingOpprettet: '2026-11-27T10:00:00',
    journalposter: [
      { journalpostId: '10', tittel: 'Søknad', dato: '2026-11-27T09:59:59', dokumenter: [] },
      { journalpostId: '11', tittel: 'Annen søknad', dato: '2026-11-27T10:00:00', dokumenter: [] },
      { journalpostId: '22', tittel: 'Samtykke', dato: '2026-11-27T10:00:01', dokumenter: [] },
    ],
  }),
}));

it('beholder dokumentenes egne tilstander og lenker etter at Under18 er avsluttet', () => {
  const behandling: Under18Grunnlag['behandling'] = {
    aktivtSteg: 'IVERKSETTES',
    status: 'AVSLUTTET',
    referanse: 'forelder',
    versjon: 3,
    åpneBehov: [],
    vent: [],
    prosesseringFeilet: false,
  };
  const grunnlag: Under18Grunnlag = {
    behandling,
    søknader: [
      { journalpostId: 10 },
      {
        journalpostId: 11,
        tilknyttetJournalpostId: 12,
        dokumentbehandling: {
          ...behandling,
          referanse: 'dokument',
          status: 'UTREDES',
          aktivtSteg: 'DIGITALISER_DOKUMENT',
        },
      },
    ],
  };
  render(<Under18Journalposter grunnlag={grunnlag} />);
  expect(screen.queryByText('Ingen dokumentbehandling opprettet')).not.toBeInTheDocument();
  expect(screen.getByText('Digitalisering')).toBeVisible();
  expect(screen.getByRole('region', { name: 'Journalførte dokumenter' })).toBeVisible();
  expect(screen.getByText('Samtykke (Journalpost 22) (27.11.2026)')).toBeVisible();
  expect(screen.getAllByRole('listitem')).toHaveLength(3);
  expect(screen.getAllByRole('link')).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'Åpne dokumentbehandling' })).toHaveAttribute('href', '/postmottak/dokument');
});

it('merker bare journalposter som er nyere enn behandlingens opprettelsestidspunkt', () => {
  render(
    <Under18Journalposter
      grunnlag={{
        behandling: {
          aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE',
          status: 'UTREDES',
          referanse: 'forelder',
          versjon: 1,
          åpneBehov: [],
          vent: [],
          prosesseringFeilet: false,
        },
        søknader: [],
      }}
    />
  );

  const [eldre, samtidig, nyere] = screen.getAllByRole('listitem');
  expect(within(eldre).queryByText('Ny')).not.toBeInTheDocument();
  expect(within(samtidig).queryByText('Ny')).not.toBeInTheDocument();
  expect(within(nyere).getByText('Ny')).toBeVisible();
  expect(within(nyere).getByText('Samtykke (Journalpost 22) (27.11.2026)')).toBeVisible();
});
