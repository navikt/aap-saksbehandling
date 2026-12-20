import { userEvent } from '@testing-library/user-event';
import { render, screen, within } from 'lib/test/CustomRender';
import { describe, expect, it, vi } from 'vitest';

import { VurderVilkar } from 'components/unntaksvurdering/VurderVilkar';
import { Vurdering1112 } from 'lib/types/unntaksvurderingTypes';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const user = userEvent.setup();

const vurdering1112: Vurdering1112 = {
  behandlingId: 'behandling-1',
  arenasaksnummer: '123456',
  status: 'ÅPEN',
  opprettetTid: '2026-01-01T00:00:00',
  person: null,
  handlinger: { kanVurdere: true, kanBeslutte: false },
  tilbakesending: null,
};

const svar = (spørsmål: RegExp, valg: 'Ja' | 'Nei') =>
  user.click(within(screen.getByRole('radiogroup', { name: spørsmål })).getByRole('radio', { name: valg }));

describe('VurderVilkar status', () => {
  it('bruker bare arbeidsspørsmålet som vises når man bytter svar på om brukeren er i arbeid', async () => {
    render(<VurderVilkar vurdering1112={vurdering1112} grunnlag={{ vurdering: null }} kanVurdere />);

    await svar(/Er brukeren i arbeid/, 'Ja');
    await svar(/nær ved å kunne øke arbeidsevnen/, 'Ja');
    await svar(/Deltar brukeren på opplæringstiltak/, 'Nei');
    expect(screen.getByText('Oppfylt')).toBeVisible();

    await svar(/Er brukeren i arbeid/, 'Nei');
    expect(screen.queryByText('Oppfylt')).not.toBeInTheDocument();
    expect(screen.queryByText('Ikke oppfylt')).not.toBeInTheDocument();

    await svar(/nær ved å bli satt i stand/, 'Nei');
    expect(screen.getByText('Ikke oppfylt')).toBeVisible();

    await svar(/Er brukeren i arbeid/, 'Ja');
    expect(screen.getByText('Oppfylt')).toBeVisible();
  });
});
