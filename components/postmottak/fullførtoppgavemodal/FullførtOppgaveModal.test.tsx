import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { FullførtOppgaveModal } from './FullførtOppgaveModal';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  push.mockClear();
});

it('viser fullført oppgave for Under18 uten å hevde at dokumentet er sendt', () => {
  render(<FullførtOppgaveModal typeBehandling="Under18" nesteBehandlingId={null} />);

  expect(screen.getByRole('heading', { name: 'Du har fullført oppgaven' })).toBeVisible();
  expect(screen.getByText('Gå tilbake til oppgavelisten for å starte på neste oppgave.')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Gå til oppgavelisten' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Gå til behandlingen' })).not.toBeInTheDocument();
  expect(screen.queryByText('Dokumentet er kategorisert og sendt.')).not.toBeInTheDocument();
});

it('beholder teksten og neste handling for journalføring med dokumenthåndtering', () => {
  render(<FullførtOppgaveModal typeBehandling="Journalføring" nesteBehandlingId="dokument" />);

  expect(screen.getByRole('heading', { name: 'Dokumentet er journalført' })).toBeVisible();
  expect(screen.getByText(/det har blitt opprettet en ny oppgave for å digitalisere dokumentet/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Start digitalisering av dokumentet' })).toBeVisible();
});

it('viser fullført oppgave for dokumenthåndtering', () => {
  render(<FullførtOppgaveModal typeBehandling="DokumentHåndtering" nesteBehandlingId={null} />);

  expect(screen.getByRole('heading', { name: 'Du har fullført oppgaven' })).toBeVisible();
  expect(screen.getByText('Gå tilbake til oppgavelisten for å starte på neste oppgave.')).toBeVisible();
});

it('viser samtykke som neste handling etter journalføring og åpner riktig behandling', async () => {
  const user = userEvent.setup();
  render(
    <FullførtOppgaveModal typeBehandling="Journalføring" nesteBehandlingId="under18" nesteTypeBehandling="Under18" />
  );

  const dialog = screen.getByRole('dialog', { name: 'Dokumentet er journalført' });
  expect(dialog).toHaveAccessibleDescription(
    'Dokumentet er journalført og det har blitt opprettet en ny oppgave for å vurdere samtykke for barn under 18 år.'
  );
  const oppgavelisten = screen.getByRole('button', { name: 'Gå til oppgavelisten' });
  const samtykke = screen.getByRole('button', { name: 'Vurder samtykke' });
  expect(screen.getAllByRole('button').slice(-2)).toEqual([oppgavelisten, samtykke]);
  expect(screen.queryByRole('button', { name: 'Start digitalisering av dokumentet' })).not.toBeInTheDocument();

  await user.click(samtykke);

  expect(push).toHaveBeenCalledExactlyOnceWith('/postmottak/under18');
  expect(dialog).toBeVisible();
});

it('går tilbake til oppgavelisten når oppgaven er fullført', async () => {
  const user = userEvent.setup();
  render(<FullførtOppgaveModal typeBehandling="Under18" nesteBehandlingId={null} />);

  await user.click(screen.getByRole('button', { name: 'Gå til oppgavelisten' }));

  expect(push).toHaveBeenCalledExactlyOnceWith('/oppgave');
  expect(screen.getByRole('dialog')).toBeVisible();
});

it('beholder navigasjonen til digitalisering for neste dokumenthåndtering', async () => {
  const user = userEvent.setup();
  render(
    <FullførtOppgaveModal
      typeBehandling="Journalføring"
      nesteBehandlingId="dokument"
      nesteTypeBehandling="DokumentHåndtering"
    />
  );

  await user.click(screen.getByRole('button', { name: 'Start digitalisering av dokumentet' }));

  expect(push).toHaveBeenCalledExactlyOnceWith('/postmottak/dokument');
});

it('åpner dokumentbehandlingen som ble opprettet etter Under18-vurderingen', async () => {
  const user = userEvent.setup();
  render(
    <FullførtOppgaveModal
      typeBehandling="Under18"
      nesteBehandlingId={null}
      opprettedeDokumentbehandlinger={[{ referanse: 'opprettet-dokumentbehandling', journalpostId: 10 }]}
    />
  );

  const oppgavelisten = screen.getByRole('button', { name: 'Gå til oppgavelisten' });
  const behandling = screen.getByRole('button', { name: 'Gå til behandlingen' });
  expect(screen.getAllByRole('button').slice(-2)).toEqual([oppgavelisten, behandling]);

  await user.click(behandling);

  expect(push).toHaveBeenCalledExactlyOnceWith('/postmottak/opprettet-dokumentbehandling');
});

it('viser godkjent samtykke og åpner digitalisering av søknaden', async () => {
  const user = userEvent.setup();
  render(
    <FullførtOppgaveModal
      typeBehandling="Under18"
      nesteBehandlingId={null}
      samtykkeGodkjent
      opprettedeDokumentbehandlinger={[{ referanse: 'opprettet-dokumentbehandling', journalpostId: 10 }]}
    />
  );

  expect(screen.getByRole('dialog', { name: 'Samtykke er godkjent' })).toHaveAccessibleDescription(
    'Samtykke er godkjent og det har blitt opprettet en ny oppgave for å digitalisere søknaden. Start digitalisering for å fullføre hele dokumenthåndteringen.'
  );

  await user.click(screen.getByRole('button', { name: 'Digital' }));

  expect(push).toHaveBeenCalledExactlyOnceWith('/postmottak/opprettet-dokumentbehandling');
});

it.each([
  { journalpostId: 10, referanse: 'dokumentbehandling-1' },
  { journalpostId: 11, referanse: 'dokumentbehandling-2' },
])(
  'åpner riktig behandling når flere er opprettet, journalpost $journalpostId',
  async ({ journalpostId, referanse }) => {
    const user = userEvent.setup();
    render(
      <FullførtOppgaveModal
        typeBehandling="Under18"
        nesteBehandlingId={null}
        samtykkeGodkjent
        opprettedeDokumentbehandlinger={[
          { referanse: 'dokumentbehandling-1', journalpostId: 10 },
          { referanse: 'dokumentbehandling-2', journalpostId: 11 },
        ]}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Samtykke er godkjent' })).toHaveAccessibleDescription(
      /nye oppgaver for å digitalisere søknadene/
    );
    await user.click(screen.getByRole('button', { name: `Gå til behandling for journalpost ${journalpostId}` }));

    expect(push).toHaveBeenCalledExactlyOnceWith(`/postmottak/${referanse}`);
  }
);

it.each(['lukkeknappen', 'Escape'])(
  'lar brukeren lukke modal med %s for å lese vurderingene uten å navigere bort',
  async (handling) => {
    const user = userEvent.setup();
    render(<FullførtOppgaveModal typeBehandling="Under18" nesteBehandlingId={null} />);

    if (handling === 'Escape') {
      await user.keyboard('{Escape}');
    } else {
      await user.click(screen.getByRole('button', { name: 'Lukk' }));
    }

    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  }
);
