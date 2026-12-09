import { render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { hentFlyt, hentUnder18Grunnlag } from 'lib/services/postmottakservice/postmottakservice';
import { Under18Grunnlag } from 'lib/types/postmottakTypes';
import { PostmottakFlytResponse } from 'vitestSetup';
import { StegKolonne } from './StegKolonne';
import { Under18MedDataFetching } from 'components/postmottak/under18/Under18MedDataFetching';

vi.mock('lib/services/postmottakservice/postmottakservice', () => ({
  hentFlyt: vi.fn(),
  hentUnder18Grunnlag: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('components/postmottak/under18/Under18MedDataFetching', () => ({
  Under18MedDataFetching: vi.fn(() => null),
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
  vi.mocked(hentFlyt).mockReset();
  vi.mocked(hentUnder18Grunnlag).mockReset();
  vi.mocked(hentUnder18Grunnlag).mockResolvedValue({ type: 'SUCCESS', status: 200, data: grunnlag });
  vi.mocked(Under18MedDataFetching).mockClear();
});

it('viser både vurderingene og fullføringsmodalen på IVERKSETTES for Under18', async () => {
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
  expect(Under18MedDataFetching).toHaveBeenCalledWith(
    { behandlingsreferanse: '7b9411c0-c8da-401f-b5d3-dd85effa4e40' },
    undefined
  );
  expect(hentFlyt).toHaveBeenCalledTimes(1);
});

it('henter opprettede dokumentbehandlinger selv om nesteBehandlingId er tom', async () => {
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
  expect(screen.getByRole('button', { name: 'Gå til behandlingen' })).toBeVisible();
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

it('henter typen til neste behandling og viser samtykke etter journalføring', async () => {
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
        visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18' },
      },
    });

  render(await StegKolonne({ aktivGruppe: 'VIDERESEND', behandlingsreferanse: 'journalføring' }));

  expect(hentFlyt).toHaveBeenNthCalledWith(2, 'under18');
  expect(screen.getByRole('button', { name: 'Vurder samtykke' })).toBeVisible();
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
