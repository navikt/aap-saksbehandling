import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DokumentInfo, Journalpost, Journalposttype, Journalstatus, Variantformat } from 'lib/types/journalpost';
import { SaksInfo } from 'lib/types/types';
import { describe, expect, it } from 'vitest';

import { HandlingerDokumentButton } from './HandlingerDokumentButton';

const sak: SaksInfo = {
  saksnummer: '12345',
  ident: '12345678910',
  opprettetTidspunkt: '2026-01-01T00:00:00',
  periode: { fom: '2026-01-01', tom: '2026-12-31' },
  status: 'UTREDES',
  behandlinger: [],
};

const dokument: DokumentInfo = {
  dokumentInfoId: 'dokument-1',
  tittel: 'Hoveddokument',
  dokumentvarianter: [
    { variantformat: Variantformat.ARKIV, saksbehandlerHarTilgang: false },
    { variantformat: Variantformat.ORIGINAL, saksbehandlerHarTilgang: true },
  ],
};

function renderHandlinger(dokumenter: DokumentInfo[]) {
  const journalpost: Journalpost = {
    journalpostId: 'journalpost-1',
    journalposttype: Journalposttype.I,
    journalstatus: Journalstatus.JOURNALFOERT,
    tema: 'AAP',
    dokumenter,
  };

  render(<HandlingerDokumentButton sak={sak} journalpost={journalpost} />);

  return userEvent.setup();
}

describe('Original dokumentvariant', () => {
  it('lenker til originalvarianten når saksbehandler har tilgang', async () => {
    const user = renderHandlinger([dokument]);

    await user.click(screen.getByRole('button', { name: 'Saksmeny' }));

    const originalvalg = screen.getByRole('menuitem', { name: 'Original' });
    expect(originalvalg).toHaveAttribute('href', '/saksbehandling/api/dokumenter/journalpost-1/dokument-1/ORIGINAL');
    expect(originalvalg).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('skjuler originalvalget når journalposten ikke har en originalvariant', async () => {
    const user = renderHandlinger([
      {
        ...dokument,
        dokumentvarianter: [{ variantformat: Variantformat.ARKIV, saksbehandlerHarTilgang: true }],
      },
    ]);

    await user.click(screen.getByRole('button', { name: 'Saksmeny' }));

    expect(screen.queryByRole('menuitem', { name: 'Original' })).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Feilregistrer sakstilknytning' })).toBeVisible();
  });

  it('deaktiverer originalvalget når saksbehandler ikke har tilgang til originalvarianten', async () => {
    const user = renderHandlinger([
      {
        ...dokument,
        dokumentvarianter: [
          { variantformat: Variantformat.ARKIV, saksbehandlerHarTilgang: true },
          { variantformat: Variantformat.ORIGINAL, saksbehandlerHarTilgang: false },
        ],
      },
    ]);

    await user.click(screen.getByRole('button', { name: 'Saksmeny' }));

    expect(screen.getByRole('menuitem', { name: 'Original' })).toHaveAttribute('aria-disabled', 'true');
  });
});
