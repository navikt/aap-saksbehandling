import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { hentFlyt, hentUnder18Grunnlag } from 'lib/services/postmottakservice/postmottakservice';
import { Under18Grunnlag } from 'lib/types/postmottakTypes';
import { PostmottakFlytResponse } from 'vitestSetup';
import { StegKolonne } from './StegKolonne';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('lib/services/postmottakservice/postmottakservice', () => ({
  hentFlyt: vi.fn(),
  hentUnder18Grunnlag: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('context/postmottak/JournalposterContext', () => ({
  useJournalposter: () => ({
    behandlingOpprettet: '2026-11-27T10:00:00',
    journalposter: [{ journalpostId: '11', tittel: 'Samtykke', dato: '2026-11-28T10:00:00', dokumenter: [] }],
  }),
}));

const grunnlag: Under18Grunnlag = {
  behandling: {
    aktivtSteg: 'IVERKSETTES',
    status: 'AVSLUTTET',
    referanse: 'under18',
    versjon: 1,
    åpneBehov: [],
    vent: [],
    prosesseringFeilet: false,
  },
  søknader: [],
};

beforeEach(() => {
  push.mockClear();
  vi.mocked(hentFlyt).mockReset();
  vi.mocked(hentUnder18Grunnlag).mockReset();
  vi.mocked(hentUnder18Grunnlag).mockResolvedValue({ type: 'SUCCESS', status: 200, data: grunnlag });
});

it('viser både vurderingene og fullføringsmodalen på IVERKSETTES for Under18', async () => {
  const user = userEvent.setup();
  vi.mocked(hentFlyt).mockResolvedValueOnce({
    type: 'SUCCESS',
    status: 200,
    data: {
      ...PostmottakFlytResponse,
      aktivGruppe: 'IVERKSETTES',
      nesteBehandlingId: null,
      visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18' },
    },
  });

  render(
    await StegKolonne({
      aktivGruppe: 'IVERKSETTES',
      behandlingsreferanse: '7b9411c0-c8da-401f-b5d3-dd85effa4e40',
    })
  );

  expect(screen.getByRole('dialog', { name: 'Du har fullført oppgaven' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Gå til oppgavelisten' })).toBeVisible();

  await user.click(screen.getByRole('button', { name: 'Lukk' }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Journalførte dokumenter' })).toBeVisible();
  expect(screen.getByText(/Samtykke \(Journalpost 11\)/)).toBeInTheDocument();
  expect(hentFlyt).toHaveBeenCalledExactlyOnceWith('7b9411c0-c8da-401f-b5d3-dd85effa4e40');
  expect(hentUnder18Grunnlag).toHaveBeenCalledExactlyOnceWith('7b9411c0-c8da-401f-b5d3-dd85effa4e40');
});

it('viser godkjent samtykke og opprettet dokumentbehandling selv om nesteBehandlingId er tom', async () => {
  vi.mocked(hentFlyt).mockResolvedValueOnce({
    type: 'SUCCESS',
    status: 200,
    data: {
      ...PostmottakFlytResponse,
      visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18' },
    },
  });
  vi.mocked(hentUnder18Grunnlag).mockResolvedValueOnce({
    type: 'SUCCESS',
    status: 200,
    data: {
      ...grunnlag,
      samtykkevurdering: { beggeForeldreSamtykket: true },
      søknader: [
        { journalpostId: 10 },
        {
          journalpostId: 11,
          dokumentbehandling: { ...grunnlag.behandling, referanse: 'opprettet-dokumentbehandling', status: 'UTREDES' },
        },
      ],
    },
  });

  render(await StegKolonne({ aktivGruppe: 'IVERKSETTES', behandlingsreferanse: 'under18' }));

  expect(hentUnder18Grunnlag).toHaveBeenCalledExactlyOnceWith('under18');
  expect(screen.getByRole('dialog', { name: 'Samtykke er godkjent' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Digital' })).toBeVisible();
  expect(screen.queryByRole('button', { name: /Gå til behandling for journalpost/ })).not.toBeInTheDocument();
});

it('viser feilen dersom opprettede dokumentbehandlinger ikke kan hentes', async () => {
  vi.mocked(hentFlyt).mockResolvedValueOnce({
    type: 'SUCCESS',
    status: 200,
    data: {
      ...PostmottakFlytResponse,
      visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18' },
    },
  });
  vi.mocked(hentUnder18Grunnlag).mockResolvedValueOnce({
    type: 'ERROR',
    status: 503,
    apiException: { message: 'Kunne ikke hente opprettede dokumentbehandlinger' },
  });

  render(await StegKolonne({ aktivGruppe: 'IVERKSETTES', behandlingsreferanse: 'under18' }));

  expect(screen.getByText('Kunne ikke hente opprettede dokumentbehandlinger')).toBeVisible();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it.each([
  { aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE', knapp: 'Vurder samtykke' },
  { aktivtSteg: 'AVKLAR_UNDER18', knapp: 'Vurder samtykke' },
] as const)('åpner neste Under18-oppgave fra IVERKSETTES med «$knapp»', async ({ aktivtSteg, knapp }) => {
  const user = userEvent.setup();
  vi.mocked(hentFlyt)
    .mockResolvedValueOnce({
      type: 'SUCCESS',
      status: 200,
      data: {
        ...PostmottakFlytResponse,
        nesteBehandlingId: 'under18',
        visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Journalføring' },
      },
    })
    .mockResolvedValueOnce({
      type: 'SUCCESS',
      status: 200,
      data: {
        ...PostmottakFlytResponse,
        aktivtSteg,
        visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18' },
      },
    });

  render(await StegKolonne({ aktivGruppe: 'IVERKSETTES', behandlingsreferanse: 'journalføring' }));

  expect(hentFlyt).toHaveBeenNthCalledWith(2, 'under18');
  await user.click(screen.getByRole('button', { name: knapp }));
  expect(push).toHaveBeenCalledExactlyOnceWith('/postmottak/under18');
});

it('viser feilen dersom typen til neste behandling ikke kan hentes', async () => {
  vi.mocked(hentFlyt)
    .mockResolvedValueOnce({
      type: 'SUCCESS',
      status: 200,
      data: { ...PostmottakFlytResponse, nesteBehandlingId: 'under18' },
    })
    .mockResolvedValueOnce({
      type: 'ERROR',
      status: 503,
      apiException: { message: 'Kunne ikke hente neste behandling' },
    });

  render(await StegKolonne({ aktivGruppe: 'VIDERESEND', behandlingsreferanse: 'journalføring' }));

  expect(screen.getByText('Kunne ikke hente neste behandling')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Start digitalisering av dokumentet' })).not.toBeInTheDocument();
});
