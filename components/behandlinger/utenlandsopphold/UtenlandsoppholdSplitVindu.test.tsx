// @vitest-environment-options {"settings":{"enableIframePageLoading":true}}

import { cleanup, render, screen, waitFor } from '@testing-library/react';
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

function visning(journalpostId: string | null) {
  return render(
    <UtenlandsoppholdSplitVindu journalpostId={journalpostId}>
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
    visning('22');

    expect(screen.getByText('Vurdering')).toBeVisible();
    expect(await screen.findByRole('tab', { name: 'Andre søknad (dokument)' })).toBeVisible();
    expect(screen.queryByRole('tab', { name: 'Første søknad (dokument)' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Søknad om opphold i utlandet')).not.toBeInTheDocument();
    await waitFor(() => expect(clientHentDokument).toHaveBeenCalledWith(22, 'd22'));
  });

  it('viser bare vurderingen uten å hente dokumenter når behandlingen er opprettet manuelt', () => {
    mockSak({ type: 'SUCCESS', status: 200, data: journalposter });
    visning(null);

    expect(screen.getByText('Vurdering')).toBeVisible();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(useSWR).not.toHaveBeenCalled();
    expect(clientHentDokument).not.toHaveBeenCalled();
  });

  it('viser feilmelding når dokumentlisten ikke kan hentes', () => {
    mockSak({ type: 'ERROR', status: 500, apiException: { message: 'feil' } });
    visning('22');

    expect(screen.getByText('Kunne ikke hente dokumentene i saken.')).toBeVisible();
  });

  it('viser feilmelding når selve dokumentet ikke kan hentes', async () => {
    mockSak({ type: 'SUCCESS', status: 200, data: journalposter });
    vi.mocked(clientHentDokument).mockRejectedValue(new Error('HTTP 500'));
    visning('22');

    expect(await screen.findByText('Kunne ikke hente dokumentet.')).toBeVisible();
  });

  it('forklarer når journalposten mangler i saken', () => {
    mockSak({ type: 'SUCCESS', status: 200, data: [] });
    visning('22');

    expect(screen.getByText('Fant ingen dokumenter for journalpost 22.')).toBeVisible();
  });
});
