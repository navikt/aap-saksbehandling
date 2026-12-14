import { render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { JournalpostOversikt, Under18Grunnlag } from 'lib/types/postmottakTypes';
import { Under18Journalposter } from './Under18Journalposter';

const journalposterMock = vi.hoisted(() => vi.fn<() => JournalpostOversikt[]>());

vi.mock('context/postmottak/JournalposterContext', () => ({
  useJournalposter: () => ({
    behandlingOpprettet: '2026-11-27T10:00:00',
    journalposter: journalposterMock(),
  }),
}));

const arkivjournalposter: JournalpostOversikt[] = [
  { journalpostId: '10', tema: 'AAP', tittel: 'Søknad', dato: '2026-11-27T09:59:59', dokumenter: [] },
  { journalpostId: '11', tema: 'AAP', tittel: 'Annen søknad', dato: '2026-11-27T10:00:00', dokumenter: [] },
  { journalpostId: '22', tema: 'AAP', tittel: 'Samtykke', dato: '2026-11-27T10:00:01', dokumenter: [] },
];
const behandling: Under18Grunnlag['behandling'] = {
  aktivtSteg: 'IVERKSETTES',
  status: 'AVSLUTTET',
  referanse: 'forelder',
  versjon: 3,
  åpneBehov: [],
  vent: [],
  prosesseringFeilet: false,
};

beforeEach(() => {
  journalposterMock.mockReturnValue(arkivjournalposter);
});

it('beholder dokumentenes egne tilstander og lenker etter at Under18 er avsluttet', () => {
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

it('viser kjente søknader med status og lenke når arkivet ikke har levert journalposter', () => {
  journalposterMock.mockReturnValue([]);
  render(
    <Under18Journalposter
      grunnlag={{
        behandling,
        søknader: [
          { journalpostId: 10 },
          {
            journalpostId: 11,
            dokumentbehandling: {
              ...behandling,
              referanse: 'dokument',
              status: 'UTREDES',
              aktivtSteg: 'DIGITALISER_DOKUMENT',
            },
          },
        ],
      }}
    />
  );

  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByText('Journalpost 10')).toBeVisible();
  expect(screen.getByText('Journalpost 11')).toBeVisible();
  expect(screen.getByText('Digitalisering')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Åpne dokumentbehandling' })).toHaveAttribute('href', '/postmottak/dokument');
  expect(screen.queryByText('Ny')).not.toBeInTheDocument();
});

it('beholder søknader fra senere arkivsider og bruker arkivmetadata uten duplikater når de lastes', () => {
  const grunnlag: Under18Grunnlag = {
    behandling,
    søknader: [
      { journalpostId: 11 },
      {
        journalpostId: 33,
        dokumentbehandling: { ...behandling, referanse: 'senere-dokument' },
      },
    ],
  };
  const { rerender } = render(<Under18Journalposter grunnlag={grunnlag} />);

  expect(screen.getAllByRole('listitem')).toHaveLength(4);
  expect(screen.getByText('Annen søknad (Journalpost 11) (27.11.2026)')).toBeVisible();
  expect(screen.getByText('Journalpost 33')).toBeVisible();
  expect(screen.getByText('Avsluttet i postmottak')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Åpne dokumentbehandling' })).toHaveAttribute(
    'href',
    '/postmottak/senere-dokument'
  );

  journalposterMock.mockReturnValue([
    ...arkivjournalposter,
    { journalpostId: '33', tema: 'AAP', tittel: 'Senere søknad', dato: '2026-11-28T10:00:00', dokumenter: [] },
  ]);
  rerender(<Under18Journalposter grunnlag={grunnlag} />);

  expect(screen.getAllByRole('listitem')).toHaveLength(4);
  expect(screen.queryByText('Journalpost 33')).not.toBeInTheDocument();
  expect(screen.getByText('Senere søknad (Journalpost 33) (28.11.2026)')).toBeVisible();
  expect(screen.getAllByRole('link', { name: 'Åpne dokumentbehandling' })).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'Åpne dokumentbehandling' })).toHaveAttribute(
    'href',
    '/postmottak/senere-dokument'
  );
});

it('skjuler listen når verken arkivet eller grunnlaget inneholder journalposter', () => {
  journalposterMock.mockReturnValue([]);
  render(<Under18Journalposter grunnlag={{ behandling, søknader: [] }} />);

  expect(screen.queryByRole('region', { name: 'Journalførte dokumenter' })).not.toBeInTheDocument();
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
