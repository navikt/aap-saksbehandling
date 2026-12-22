// @vitest-environment-options {"settings":{"enableIframePageLoading":true}}

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import useSWR from 'swr';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { UtenlandsoppholdSplitVindu } from 'components/behandlinger/utenlandsopphold/UtenlandsoppholdSplitVindu';
import { clientHentDokument } from 'lib/dokumentClientApi';
import { Journalpost } from 'lib/types/journalpost';

vi.mock('lib/dokumentClientApi', () => ({
  clientHentAlleDokumenterPåSak: vi.fn(),
  clientHentDokument: vi.fn(),
}));

const journalpost = (id: string, tittel: string, dokumentInfoId: string) =>
  ({
    journalpostId: id,
    tittel,
    dokumenter: [{ dokumentInfoId, tittel: `${tittel} (dokument)`, dokumentvarianter: [] }],
  }) as unknown as Journalpost;

const journalposter = [journalpost('11', 'Første søknad', 'd11'), journalpost('22', 'Andre søknad', 'd22')];

function mockSak(respons: unknown) {
  vi.mocked(useSWR).mockReturnValue({ data: respons, error: undefined, mutate: vi.fn() } as never);
}

function visning(journalpostId: string | null, behandledeJournalpostIder: string[]) {
  return render(
    <UtenlandsoppholdSplitVindu journalpostId={journalpostId} behandledeJournalpostIder={behandledeJournalpostIder}>
      <div>Vurdering</div>
    </UtenlandsoppholdSplitVindu>
  );
}

describe('UtenlandsoppholdSplitVindu', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'about:blank');
    URL.revokeObjectURL = vi.fn();
    vi.mocked(clientHentDokument).mockResolvedValue(new Blob(['pdf']));
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('viser journalposten som opprettet behandlingen', async () => {
    mockSak({ type: 'SUCCESS', status: 200, data: journalposter });
    visning('22', ['11', '22']);

    expect(screen.getByText('Vurdering')).toBeVisible();
    expect(await screen.findByRole('tab', { name: 'Andre søknad (dokument)' })).toBeVisible();
    expect(screen.queryByRole('tab', { name: 'Første søknad (dokument)' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Søknad om opphold i utlandet')).not.toBeInTheDocument();
    await waitFor(() => expect(clientHentDokument).toHaveBeenCalledWith(22, 'd22'));
  });

  it('lar saksbehandler velge blant behandlede søknader når behandlingen er opprettet manuelt', async () => {
    mockSak({ type: 'SUCCESS', status: 200, data: journalposter });
    visning(null, ['11', '22']);

    await waitFor(() => expect(clientHentDokument).toHaveBeenCalledWith(11, 'd11'));
    await userEvent.selectOptions(screen.getByLabelText('Søknad om opphold i utlandet'), '22');

    await waitFor(() => expect(clientHentDokument).toHaveBeenCalledWith(22, 'd22'));
    expect(await screen.findByRole('tab', { name: 'Andre søknad (dokument)' })).toBeVisible();
  });

  it('forklarer at det ikke finnes behandlede søknader', () => {
    mockSak({ type: 'SUCCESS', status: 200, data: journalposter });
    visning(null, []);

    expect(screen.getByText('Ingen behandlede søknader om utenlandsopphold i saken.')).toBeVisible();
    expect(clientHentDokument).not.toHaveBeenCalled();
  });

  it('viser feilmelding når dokumentlisten ikke kan hentes', () => {
    mockSak({ type: 'ERROR', status: 500, apiException: { message: 'feil' } });
    visning('22', ['22']);

    expect(screen.getByText('Kunne ikke hente dokumentene i saken.')).toBeVisible();
  });

  it('viser feilmelding når selve dokumentet ikke kan hentes', async () => {
    mockSak({ type: 'SUCCESS', status: 200, data: journalposter });
    vi.mocked(clientHentDokument).mockRejectedValue(new Error('HTTP 500'));
    visning('22', ['22']);

    expect(await screen.findByText('Kunne ikke hente dokumentet.')).toBeVisible();
  });

  it('forklarer når journalposten mangler i saken', () => {
    mockSak({ type: 'SUCCESS', status: 200, data: [] });
    visning('22', ['22']);

    expect(screen.getByText('Fant ingen dokumenter for journalpost 22.')).toBeVisible();
  });
});
