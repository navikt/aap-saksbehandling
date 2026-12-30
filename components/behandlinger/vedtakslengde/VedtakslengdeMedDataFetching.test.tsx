import { describe, expect, it, vi } from 'vitest';

import { VedtakslengdeBeslutningSteg } from 'components/behandlinger/vedtakslengde/VedtakslengdeBeslutningSteg';
import { VedtakslengdeMedDataFetching } from 'components/behandlinger/vedtakslengde/VedtakslengdeMedDataFetching';
import { VedtakslengdeSteg } from 'components/behandlinger/vedtakslengde/VedtakslengdeSteg';

const { hentVedtakslengdeGrunnlag } = vi.hoisted(() => ({ hentVedtakslengdeGrunnlag: vi.fn() }));
vi.mock('lib/services/saksbehandlingservice/saksbehandlingService', () => ({
  hentVedtakslengdeGrunnlag,
  hentBehandling: vi.fn(async () => ({ type: 'ERROR' })),
  hentMellomlagring: vi.fn(async () => undefined),
}));

describe('VedtakslengdeMedDataFetching', () => {
  it.each([
    ['gammel visning uten beslutninger', undefined, VedtakslengdeSteg],
    ['gammel visning når beslutninger er null', null, VedtakslengdeSteg],
    ['ny visning med beslutninger', { vedtatte: [], nye: [] }, VedtakslengdeBeslutningSteg],
  ])('%s', async (_, beslutninger, forventet) => {
    hentVedtakslengdeGrunnlag.mockResolvedValue({
      type: 'SUCCESS',
      data: { harTilgangTilÅSaksbehandle: true, beslutninger },
    });

    const element = await VedtakslengdeMedDataFetching({
      behandlingsreferanse: 'ref',
      behandlingVersjon: 0,
      readOnly: false,
      erIkkePåVent: true,
    });

    expect(element.type).toBe(forventet);
  });
});
