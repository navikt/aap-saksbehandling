// @vitest-environment-options {"settings":{"enableIframePageLoading":true}}

import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SWRConfig } from 'swr';
import {
  postmottakHentDokumentClient,
  postmottakHentUnder18DokumentClient,
  postmottakHentJournalposterClient,
} from 'lib/postmottakClientApi';
import { JournalpostOversikt, JournalposterRespons } from 'lib/types/postmottakTypes';
import { PostmottakSplitVindu } from 'components/postmottak/splitvindu/PostmottakSplitVindu';
import { Under18Journalposter } from 'components/postmottak/under18/Under18Journalposter';

vi.unmock('swr');
vi.mock('lib/postmottakClientApi', () => ({
  postmottakHentDokumentClient: vi.fn(),
  postmottakHentUnder18DokumentClient: vi.fn(),
  postmottakHentJournalposterClient: vi.fn(),
}));

const createObjectURL = vi.fn(() => 'about:blank');
const revokeObjectURL = vi.fn();
const journalpost: JournalpostOversikt = {
  journalpostId: '22',
  tittel: 'Samtykke',
  tema: 'AAP',
  dato: '2026-11-27T10:00:00',
  dokumenter: [
    { dokumentInfoId: 'felles-id', tittel: 'Signert samtykke', kanForhåndsvises: true },
    { dokumentInfoId: 'uten-forhandsvisning', tittel: 'Vedlegg uten arkivvariant', kanForhåndsvises: false },
  ],
};

function svar(data: JournalposterRespons) {
  return { type: 'SUCCESS' as const, status: 200, data };
}

function visDokumenter(visAlleJournalposter = true, visOversikt = false) {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <PostmottakSplitVindu
        visAlleJournalposter={visAlleJournalposter}
        behandlingsreferanse="behandling"
        behandlingOpprettet="2026-11-27T09:00:00"
        journalpostId={11}
        dokumenter={[{ dokumentInfoId: 'felles-id', tittel: 'Søknad' }]}
      >
        {visOversikt ? (
          <Under18Journalposter
            grunnlag={{
              behandling: {
                aktivtSteg: 'AVKLAR_UNDER18_SAMTYKKE',
                status: 'UTREDES',
                referanse: 'behandling',
                versjon: 1,
                åpneBehov: [],
                vent: [],
                prosesseringFeilet: false,
              },
              søknader: [],
            }}
          />
        ) : (
          'Behandlingssteg'
        )}
      </PostmottakSplitVindu>
    </SWRConfig>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = revokeObjectURL;
    }
  );
  vi.mocked(postmottakHentDokumentClient).mockResolvedValue(new Blob(['pdf']));
  vi.mocked(postmottakHentUnder18DokumentClient).mockResolvedValue(new Blob(['pdf']));
  vi.mocked(postmottakHentJournalposterClient).mockResolvedValue(
    svar({ journalposter: [journalpost], finnesNesteSide: false })
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('starter med behandlingens dokument og bruker riktig journalpost ved bytte, også med lik dokument-ID', async () => {
  const user = userEvent.setup();
  visDokumenter();
  await screen.findByTitle('Dokumentvisning');
  expect(postmottakHentUnder18DokumentClient).toHaveBeenLastCalledWith('11', 'felles-id', expect.any(AbortSignal));
  await user.click(await screen.findByRole('tab', { name: 'Signert samtykke Ny' }));

  await waitFor(() =>
    expect(postmottakHentUnder18DokumentClient).toHaveBeenLastCalledWith('22', 'felles-id', expect.any(AbortSignal))
  );
  const fane = screen.getByRole('tab', { name: 'Signert samtykke Ny' });
  expect(fane).toHaveAttribute('aria-selected', 'true');
  expect(fane).not.toHaveTextContent('22');
  await user.hover(fane);
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Samtykke 22');
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  expect(revokeObjectURL).toHaveBeenCalled();
});

it('henter ikke dokumenter som backend sier ikke kan forhåndsvises', async () => {
  const user = userEvent.setup();
  visDokumenter();
  await user.click(await screen.findByRole('tab', { name: 'Signert samtykke Ny' }));
  await screen.findByTitle('Dokumentvisning');
  const kallFørBytte = vi.mocked(postmottakHentUnder18DokumentClient).mock.calls.length;
  await user.click(screen.getByRole('tab', { name: 'Vedlegg uten arkivvariant Ny' }));

  expect(screen.getByText('Dette dokumentet kan ikke forhåndsvises.')).toBeVisible();
  expect(screen.queryByTitle('Dokumentvisning')).not.toBeInTheDocument();
  expect(postmottakHentUnder18DokumentClient).toHaveBeenCalledTimes(kallFørBytte);
});

it('følger sluttpeker også etter en tom side og unngår duplikater', async () => {
  const user = userEvent.setup();
  vi.mocked(postmottakHentJournalposterClient)
    .mockResolvedValueOnce(svar({ journalposter: [], finnesNesteSide: true, sluttpeker: 'side+2/=' }))
    .mockResolvedValueOnce(svar({ journalposter: [journalpost, journalpost], finnesNesteSide: false }));
  visDokumenter();
  await user.click(await screen.findByRole('button', { name: 'Last flere journalposter' }));

  await screen.findByRole('tab', { name: 'Signert samtykke Ny' });
  expect(postmottakHentJournalposterClient).toHaveBeenLastCalledWith('behandling', 'side+2/=');
  expect(screen.getAllByRole('tab')).toHaveLength(3);
  expect(screen.queryByRole('button', { name: 'Last flere journalposter' })).not.toBeInTheDocument();
});

it('viser de samme journalpostene i oversikten og forhåndsvisningen når flere lastes inn', async () => {
  const user = userEvent.setup();
  const behandlingensJournalpost: JournalpostOversikt = {
    journalpostId: '11',
    tittel: 'Søknad fra arkivet',
    tema: 'AAP',
    dato: '2026-11-26T10:00:00',
    dokumenter: [{ dokumentInfoId: 'felles-id', tittel: 'Søknad', kanForhåndsvises: true }],
  };
  const nesteJournalpost: JournalpostOversikt = {
    ...journalpost,
    journalpostId: '33',
    tittel: 'Ettersending',
    dokumenter: [{ dokumentInfoId: 'vedlegg', tittel: 'Vedlegg', kanForhåndsvises: true }],
  };
  vi.mocked(postmottakHentJournalposterClient)
    .mockResolvedValueOnce(
      svar({
        journalposter: [behandlingensJournalpost, journalpost, journalpost],
        finnesNesteSide: true,
        sluttpeker: 'side2',
      })
    )
    .mockResolvedValueOnce(svar({ journalposter: [journalpost, nesteJournalpost], finnesNesteSide: false }));
  visDokumenter(true, true);

  const oversikt = within(screen.getByRole('region', { name: 'Journalførte dokumenter' }));
  expect(await oversikt.findByText('Samtykke (Journalpost 22) (27.11.2026)')).toBeVisible();
  expect(oversikt.getByText('Søknad fra arkivet (Journalpost 11) (26.11.2026)')).toBeVisible();
  expect(screen.getByRole('tab', { name: 'Søknad' })).not.toHaveTextContent('Ny');
  expect(within(screen.getByRole('tab', { name: 'Signert samtykke Ny' })).getByText('Ny')).toBeVisible();
  expect(oversikt.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getAllByRole('tab')).toHaveLength(3);

  await user.click(screen.getByRole('button', { name: 'Last flere journalposter' }));

  expect(await oversikt.findByText('Ettersending (Journalpost 33) (27.11.2026)')).toBeVisible();
  const nyFane = await screen.findByRole('tab', { name: 'Vedlegg Ny' });
  expect(within(nyFane).getByText('Ny')).toBeVisible();
  expect(oversikt.getAllByRole('listitem')).toHaveLength(3);
  expect(screen.getAllByRole('tab')).toHaveLength(4);
  expect(postmottakHentJournalposterClient).toHaveBeenCalledTimes(2);
});

it('viser listefeil og lar saksbehandler prøve igjen uten å miste behandlingens dokument', async () => {
  const user = userEvent.setup();
  vi.mocked(postmottakHentJournalposterClient).mockResolvedValueOnce({
    type: 'ERROR',
    status: 503,
    apiException: { message: 'Utilgjengelig' },
  });
  visDokumenter(true, true);
  expect(await screen.findByText('Kunne ikke hente journalpostlisten.')).toBeVisible();
  const oversikt = within(screen.getByRole('region', { name: 'Journalførte dokumenter' }));
  expect(oversikt.getByText('Journalpost 11')).toBeVisible();
  expect(oversikt.queryByText('Ny')).not.toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Søknad' })).not.toHaveTextContent('Ny');
  expect(await screen.findByTitle('Dokumentvisning')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Prøv igjen' }));

  expect(await screen.findByRole('tab', { name: 'Signert samtykke Ny' })).toBeVisible();
  expect(oversikt.getByText('Samtykke (Journalpost 22) (27.11.2026)')).toBeVisible();
  expect(screen.queryByText('Kunne ikke hente journalpostlisten.')).not.toBeInTheDocument();
});

it('viser dokumentfeil i stedet for en ødelagt PDF og støtter nytt forsøk', async () => {
  const user = userEvent.setup();
  vi.mocked(postmottakHentUnder18DokumentClient).mockRejectedValueOnce(new Error('HTTP 403'));
  visDokumenter();
  expect(await screen.findByText('Kunne ikke hente dokumentet.')).toBeVisible();
  expect(screen.queryByTitle('Dokumentvisning')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Prøv igjen' }));

  expect(await screen.findByTitle('Dokumentvisning')).toBeVisible();
});

it('ignorerer et sent dokumentsvar etter at saksbehandler har byttet journalpost', async () => {
  const user = userEvent.setup();
  let fullfør: (blob: Blob) => void = () => {
    throw new Error('Dokumentkallet har ikke startet');
  };
  vi.mocked(postmottakHentUnder18DokumentClient).mockImplementationOnce(
    () =>
      new Promise<Blob>((resolve) => {
        fullfør = resolve;
      })
  );
  visDokumenter();
  await user.click(await screen.findByRole('tab', { name: 'Signert samtykke Ny' }));
  await screen.findByTitle('Dokumentvisning');
  expect(createObjectURL).toHaveBeenCalledTimes(1);
  await act(async () => fullfør(new Blob(['gammelt dokument'])));
  expect(createObjectURL).toHaveBeenCalledTimes(1);
});

it('beholder bare behandlingens dokumenter og henter ikke journalpostlisten for vanlige behandlinger', async () => {
  const user = userEvent.setup();
  visDokumenter(false);

  expect(await screen.findByTitle('Dokumentvisning')).toBeVisible();
  expect(screen.getAllByRole('tab')).toHaveLength(1);
  expect(screen.getByRole('tab', { name: 'Søknad' })).toHaveAttribute('aria-selected', 'true');
  expect(postmottakHentJournalposterClient).not.toHaveBeenCalled();
  expect(postmottakHentDokumentClient).toHaveBeenCalledExactlyOnceWith(11, 'felles-id');
  expect(postmottakHentUnder18DokumentClient).not.toHaveBeenCalled();
  expect(screen.queryByText('Henter dokument …')).not.toBeInTheDocument();
  expect(screen.queryByText('Kunne ikke hente journalpostlisten.')).not.toBeInTheDocument();

  const fane = screen.getByRole('tab', { name: 'Søknad' });
  expect(fane).not.toHaveTextContent('11');
  await user.hover(fane);
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Journalpost 11');
});
