import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from 'lib/test/CustomRender';
import { userEvent } from '@testing-library/user-event';
import {
  LøsAvklaringsbehovPåBehandling,
  MellomlagretVurderingResponse,
  SykdomsvurderingBrevGrunnlag,
} from 'lib/types/types';
import { SykdomsvurderingBrev } from 'components/behandlinger/sykdom/sykdomsvurderingbrev/SykdomsvurderingBrev';
import { Behovstype } from 'lib/utils/form';
import { FetchResponse } from 'lib/utils/api';
import createFetchMock from 'vitest-fetch-mock';
import { defaultFlytResponse, setMockFlytResponse } from 'vitestSetup';
import useSWR from 'swr';
import { dokumentkilder, journalposterMedDokumentkilder } from 'lib/test/dokumentkilder';

const opprinneligSWRMock = vi.mocked(useSWR).getMockImplementation()!;
const løsAvklaringsbehov = vi.fn((_request: LøsAvklaringsbehovPåBehandling, callback?: () => void) => callback?.());

vi.mock('hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov', () => ({
  useLøsAvklaringsbehov: () => ({
    løsAvklaringsbehov,
    løsAvklaringsbehovIsLoading: false,
    løsAvklaringsbehovStatus: undefined,
    løsAvklaringsbehovError: undefined,
  }),
}));

const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();
const user = userEvent.setup();

const grunnlag: SykdomsvurderingBrevGrunnlag = {
  vurdering: undefined,
  historiskeVurderinger: [],
  kanSaksbehandle: true,
};

beforeEach(() => {
  fetchMock.resetMocks();
  fetchMock.mockResponse(JSON.stringify({ type: 'SUCCESS', data: {} }));
  løsAvklaringsbehov.mockClear();
  vi.mocked(useSWR).mockImplementation((...args) => {
    const response = opprinneligSWRMock(...args);
    return args[0] === 'api/dokumenter/sak/123'
      ? { ...response, data: { type: 'SUCCESS', data: journalposterMedDokumentkilder } }
      : response;
  });
  setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'SYKDOMSVURDERING_BREV' });
});

describe('sykdomsvurdering for brev', () => {
  it('kan velge dokumentreferanser uten å bekrefte vurderingen', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        grunnlag={grunnlag}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Legg til' }));
    const dokumentvelger = within(screen.getByRole('dialog', { name: 'Velg dokumenter' }));
    await user.click(dokumentvelger.getByRole('checkbox', { name: 'Velg Legeerklæring' }));
    await user.click(dokumentvelger.getByRole('button', { name: 'Bekreft' }));

    expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
    expect(screen.queryByText('Du må skrive en individuell begrunnelse')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' })).not.toHaveAttribute(
      'readonly'
    );
  });

  it('viser ikke legg til dokumenter når vurderingen er skrivebeskyttet', () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        grunnlag={grunnlag}
        typeBehandling={'Førstegangsbehandling'}
        readOnly
        behandlingVersjon={0}
      />
    );

    expect(screen.getByRole('heading', { name: 'Dokumenter brukt i vurderingen' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Legg til' })).not.toBeInTheDocument();
  });

  it('Skal vise vurderingsfelt', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        grunnlag={grunnlag}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
      />
    );
    const textbox = screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' });
    expect(textbox).toBeVisible();
  });

  it('Skal vise feilmelding dersom vurderingsfeltet ikke har blitt besvart', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        grunnlag={grunnlag}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
      />
    );
    const button = screen.getByRole('button', { name: 'Bekreft' });
    await user.click(button);

    expect(await screen.findByText('Du må skrive en individuell begrunnelse')).toBeVisible();
  });
});

const mellomlagring: MellomlagretVurderingResponse = {
  mellomlagretVurdering: {
    avklaringsbehovkode: Behovstype.SYKDOMSVURDERING_BREV_KODE,
    behandlingId: { id: 1 },
    data: '{"vurdering":"Dette er min vurdering som er mellomlagret", "vurderingSkalFyllesUt": "ja"}',
    vurdertDato: '2025-08-21T12:00:00.000',
    vurdertAv: 'Jan T. Loven',
  },
};

const grunnlagMedVurdering: SykdomsvurderingBrevGrunnlag = {
  historiskeVurderinger: [],
  kanSaksbehandle: true,
  vurdering: {
    kilder: [],
    vurdering: 'Dette er min vurdering som er bekreftet',
    vurderingerMeta: { vurdertAv: { ident: 'Saksbehandler', dato: '2025-08-21', kilde: 'SAKSBEHANDLER' } },
  },
};

const grunnlagUtenVurdering: SykdomsvurderingBrevGrunnlag = {
  historiskeVurderinger: [],
  kanSaksbehandle: true,
};

it('skal resette state i felt dersom Avbryt-knappen blir trykket', async () => {
  setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'VURDER_BISTANDSBEHOV' });

  render(
    <SykdomsvurderingBrev
      foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
      grunnlag={grunnlagMedVurdering}
      readOnly={false}
      behandlingVersjon={0}
      typeBehandling={'Førstegangsbehandling'}
    />
  );

  const endreKnapp = screen.getByRole('button', { name: 'Endre' });
  await user.click(endreKnapp);

  const begrunnelseFelt = screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' });
  await user.clear(begrunnelseFelt);
  await user.type(begrunnelseFelt, 'Dette er en ny begrunnelse');
  expect(begrunnelseFelt).toHaveValue('Dette er en ny begrunnelse');

  await user.click(screen.getByRole('button', { name: 'Legg til' }));
  const dokumentvelger = within(screen.getByRole('dialog', { name: 'Velg dokumenter' }));
  await user.click(dokumentvelger.getByRole('checkbox', { name: 'Velg Legeerklæring' }));
  await user.click(dokumentvelger.getByRole('button', { name: 'Bekreft' }));
  expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();

  await user.click(screen.getByRole('button', { name: 'Rediger navn på Legeerklæring' }));
  await user.clear(screen.getByRole('textbox', { name: 'Dokumentnavn' }));
  await user.type(screen.getByRole('textbox', { name: 'Dokumentnavn' }), 'Endret dokumentnavn');
  await user.click(screen.getByRole('button', { name: 'Lagre navn' }));
  expect(await screen.findByRole('link', { name: 'Endret dokumentnavn' })).toBeVisible();

  const avbrytKnapp = screen.getByRole('button', { name: 'Avbryt' });
  await user.click(avbrytKnapp);

  const begrunnelseFeltEtterAvbryt = screen.getByRole('textbox', {
    name: 'Derfor får du AAP / Derfor får du ikke AAP',
  });
  expect(begrunnelseFeltEtterAvbryt).toHaveValue('Dette er min vurdering som er bekreftet');
  expect(screen.queryByRole('link', { name: 'Legeerklæring' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Endret dokumentnavn' })).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Endre' }));
  await user.click(screen.getByRole('button', { name: 'Legg til' }));
  const dokumentvelgerEtterAvbryt = within(screen.getByRole('dialog', { name: 'Velg dokumenter' }));
  await user.click(dokumentvelgerEtterAvbryt.getByRole('checkbox', { name: 'Velg Legeerklæring' }));
  await user.click(dokumentvelgerEtterAvbryt.getByRole('button', { name: 'Bekreft' }));
  expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
});

describe('mellomlagring', () => {
  it('mellomlagrer kildevalg også når begrunnelsen ikke er endret', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        grunnlag={grunnlagMedVurdering}
        typeBehandling="Førstegangsbehandling"
        readOnly={false}
        behandlingVersjon={0}
      />
    );
    await user.click(screen.getByRole('button', { name: 'Legg til' }));
    const dokumentvelger = within(screen.getByRole('dialog', { name: 'Velg dokumenter' }));
    await user.click(dokumentvelger.getByRole('checkbox', { name: 'Velg Legeerklæring' }));
    await user.click(dokumentvelger.getByRole('button', { name: 'Bekreft' }));

    await waitFor(
      () =>
        expect(fetchMock).toHaveBeenCalledWith(
          '/saksbehandling/api/mellomlagring',
          expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({
              avklaringsbehovkode: Behovstype.SYKDOMSVURDERING_BREV_KODE,
              behandlingsReferanse: '456',
              data: JSON.stringify({
                vurdering: grunnlagMedVurdering.vurdering?.vurdering,
                kilder: [dokumentkilder[0]],
              }),
            }),
          })
        ),
      { timeout: 4000 }
    );
  });

  describe('lagrede dokumentkilder', () => {
    it.each([false, true])('sender hele kildevalget ved bekreftelse, fjern alle: %s', async (fjernAlle) => {
      render(
        <SykdomsvurderingBrev
          foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
          grunnlag={{
            ...grunnlagMedVurdering,
            vurdering: { ...grunnlagMedVurdering.vurdering!, kilder: [dokumentkilder[0]] },
          }}
          typeBehandling="Førstegangsbehandling"
          readOnly={false}
          behandlingVersjon={7}
        />
      );
      if (fjernAlle) {
        await user.click(screen.getByRole('button', { name: 'Fjern Legeerklæring' }));
      } else {
        await user.click(screen.getByRole('button', { name: 'Rediger navn på Legeerklæring' }));
        const navnefelt = screen.getByRole('textbox', { name: 'Dokumentnavn' });
        await user.clear(navnefelt);
        await user.type(navnefelt, 'Opplysninger fra lege');
        await user.click(screen.getByRole('button', { name: 'Lagre navn' }));
      }
      await user.click(screen.getByRole('button', { name: 'Bekreft' }));
      await waitFor(() =>
        expect(løsAvklaringsbehov).toHaveBeenCalledWith(
          {
            behandlingVersjon: 7,
            referanse: '456',
            behov: {
              behovstype: Behovstype.SYKDOMSVURDERING_BREV_KODE,
              vurdering: grunnlagMedVurdering.vurdering?.vurdering,
              kilder: fjernAlle ? [] : [{ ...dokumentkilder[0], dokumentnavn: 'Opplysninger fra lege' }],
            },
          },
          expect.any(Function)
        )
      );
      await user.click(screen.getByRole('button', { name: 'Endre' }));
      await user.click(screen.getByRole('button', { name: 'Legg til' }));
      const dokumentvelger = within(screen.getByRole('dialog', { name: 'Velg dokumenter' }));
      await user.click(dokumentvelger.getByRole('checkbox', { name: 'Velg Annen dokumentasjon' }));
      await user.click(dokumentvelger.getByRole('button', { name: 'Bekreft' }));
      await user.click(screen.getByRole('button', { name: 'Avbryt' }));
      expect(screen.queryByRole('link', { name: 'Annen dokumentasjon' })).not.toBeInTheDocument();
      if (!fjernAlle) {
        expect(screen.getByRole('link', { name: 'Opplysninger fra lege' })).toBeVisible();
      } else {
        expect(screen.queryByRole('link', { name: 'Legeerklæring' })).not.toBeInTheDocument();
      }
    });

    it('respekterer kanSaksbehandle og viser lagrede kilder selv om dokumentlisten ikke er hentet', () => {
      render(
        <SykdomsvurderingBrev
          foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
          grunnlag={{
            ...grunnlagMedVurdering,
            kanSaksbehandle: false,
            vurdering: { ...grunnlagMedVurdering.vurdering!, kilder: [dokumentkilder[0]] },
          }}
          typeBehandling="Førstegangsbehandling"
          readOnly={false}
          behandlingVersjon={0}
        />
      );
      expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
      expect(screen.queryByRole('button', { name: 'Legg til' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Endre' })).not.toBeInTheDocument();
    });

    it('viser kildenes lagrede navn og dato i tidligere vurderinger uten å kopiere dem til ny vurdering', async () => {
      render(
        <SykdomsvurderingBrev
          foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
          grunnlag={{
            ...grunnlag,
            historiskeVurderinger: [
              {
                ...grunnlagMedVurdering.vurdering!,
                kilder: [{ ...dokumentkilder[0], dokumentnavn: 'Historisk navn', journalføringsdato: '2025-12-01' }],
              },
            ],
          }}
          typeBehandling="Revurdering"
          readOnly={false}
          behandlingVersjon={0}
        />
      );
      await user.click(
        within(screen.getByRole('region', { name: 'Tidligere vurderinger' })).getByRole('button', { name: 'Vis mer' })
      );
      expect(screen.getByText('Historisk navn (01.12.2025)')).toBeVisible();
      expect(screen.queryByRole('list', { name: 'Valgte dokumenter' })).not.toBeInTheDocument();
    });
  });

  it('gjenoppretter kilder fra utkast og gjenoppretter bekreftede kilder når utkastet slettes', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        grunnlag={{
          ...grunnlagMedVurdering,
          vurdering: { ...grunnlagMedVurdering.vurdering!, kilder: [dokumentkilder[0]] },
        }}
        typeBehandling="Førstegangsbehandling"
        readOnly={false}
        behandlingVersjon={0}
        initialMellomlagretVurdering={{
          ...mellomlagring.mellomlagretVurdering!,
          data: JSON.stringify({ vurdering: 'Utkast', kilder: [dokumentkilder[1]] }),
        }}
      />
    );
    expect(screen.getByRole('link', { name: 'Annen dokumentasjon' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Legeerklæring' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Slett utkast' }));
    expect(await screen.findByRole('link', { name: 'Legeerklæring' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Annen dokumentasjon' })).not.toBeInTheDocument();
  });

  it('bevarer bekreftede kilder når et eldre utkast ikke inneholder kildefeltet', () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        grunnlag={{
          ...grunnlagMedVurdering,
          vurdering: { ...grunnlagMedVurdering.vurdering!, kilder: [dokumentkilder[0]] },
        }}
        typeBehandling="Førstegangsbehandling"
        readOnly={false}
        behandlingVersjon={0}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );
    expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' })).toHaveValue(
      'Dette er min vurdering som er mellomlagret'
    );
  });

  it('Skal vise en tekst om hvem som har gjort vurderingen dersom det finnes en mellomlagring', () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );
    const tekst = screen.getByText('Utkast lagret 21.08.2025 12:00 (Jan T. Loven)');
    expect(tekst).toBeVisible();
  });

  it('Skal ikke vise tekst om hvem som har gjort mellomlagring dersom bruker trykker på slett mellomlagring', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    expect(screen.getByText('Utkast lagret 21.08.2025 12:00 (Jan T. Loven)')).toBeVisible();

    const mockFetchResponseSlettMellomlagring: FetchResponse<object> = { type: 'SUCCESS', status: 202, data: {} };
    fetchMock.mockResponse(JSON.stringify(mockFetchResponseSlettMellomlagring));

    const slettKnapp = screen.getByRole('button', { name: 'Slett utkast' });
    await user.click(slettKnapp);

    expect(screen.queryByText('Utkast lagret 21.08.2025 12:00 (Jan T. Loven)')).not.toBeInTheDocument();
  });

  it('Skal bruke mellomlagring som defaultValue i skjema dersom det finnes', () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    const begrunnelseFelt = screen.getByRole('textbox', {
      name: 'Derfor får du AAP / Derfor får du ikke AAP',
    });

    expect(begrunnelseFelt).toHaveValue('Dette er min vurdering som er mellomlagret');
  });

  it('Skal bruke bekreftet vurdering fra grunnlag som defaultValue i skjema dersom mellomlagring ikke finnes', () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
        grunnlag={grunnlagMedVurdering}
      />
    );

    const begrunnelseFelt = screen.getByRole('textbox', {
      name: 'Derfor får du AAP / Derfor får du ikke AAP',
    });

    expect(begrunnelseFelt).toHaveValue('Dette er min vurdering som er bekreftet');
  });

  it('Skal resette skjema til tomt skjema dersom det ikke finnes en bekreftet vurdering og bruker sletter mellomlagring', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    await user.type(
      screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' }),
      ' her er ekstra tekst'
    );

    expect(screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' })).toHaveValue(
      'Dette er min vurdering som er mellomlagret her er ekstra tekst'
    );

    const slettKnapp = screen.getByRole('button', { name: 'Slett utkast' });
    await user.click(slettKnapp);

    expect(screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' })).toHaveValue('');
  });

  it('Skal resette skjema til bekreftet vurdering dersom det finnes en bekreftet vurdering og bruker sletter mellomlagring', async () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={false}
        behandlingVersjon={0}
        grunnlag={grunnlagMedVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    await user.type(
      screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' }),
      ' her er ekstra tekst'
    );

    expect(screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' })).toHaveValue(
      'Dette er min vurdering som er mellomlagret her er ekstra tekst'
    );

    const mockFetchResponseSlettMellomlagring: FetchResponse<object> = { type: 'SUCCESS', status: 202, data: {} };
    fetchMock.mockResponse(JSON.stringify(mockFetchResponseSlettMellomlagring));

    const slettKnapp = screen.getByRole('button', {
      name: /slett utkast/i,
    });

    await user.click(slettKnapp);

    expect(screen.getByRole('textbox', { name: 'Derfor får du AAP / Derfor får du ikke AAP' })).toHaveValue(
      'Dette er min vurdering som er bekreftet'
    );
  });

  it('Skal ikke være mulig å slette mellomlagring hvis det er readOnly', () => {
    render(
      <SykdomsvurderingBrev
        foreløpigBehandlingsutfall={{ tidligereVurderinger: [] }}
        typeBehandling={'Førstegangsbehandling'}
        readOnly={true}
        behandlingVersjon={0}
        grunnlag={grunnlagMedVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    const slettKnapp = screen.queryByRole('button', { name: 'Slett utkast' });
    expect(slettKnapp).not.toBeInTheDocument();
  });
});
