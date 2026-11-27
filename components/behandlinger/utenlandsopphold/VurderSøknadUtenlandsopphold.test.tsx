import { userEvent } from '@testing-library/user-event';
import { render, screen } from 'lib/test/CustomRender';
import { SøknadUtenlandsoppholdGrunnlag } from 'lib/types/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import createFetchMock from 'vitest-fetch-mock';
import { defaultFlytResponse, setMockFlytResponse } from 'vitestSetup';

import { antallDagerIKalenderår } from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { VurderSøknadUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VurderSøknadUtenlandsopphold';

const user = userEvent.setup();
const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();

const tomtGrunnlag: SøknadUtenlandsoppholdGrunnlag = {
  harTilgangTilÅSaksbehandle: true,
  vedtatteGodkjente: [],
  vedtatteUnderkjente: [],
  vedtatteBegrunnelser: [],
  nyeGodkjente: [],
  nyeUnderkjente: [],
};

const grunnlagMedVedtattOpphold: SøknadUtenlandsoppholdGrunnlag = {
  ...tomtGrunnlag,
  vedtatteGodkjente: [{ land: 'ESP', fom: '2026-03-01', tom: '2026-03-20', vurderingerMeta: {} }],
};

async function velgUtfall(utfall: 'Ja, godkjent' | 'Nei, ikke godkjent' | 'Delvis godkjent') {
  await user.click(screen.getByRole('radio', { name: utfall }));
}

async function leggTilOpphold(knapp: string, land: string, fom: string, tom: string) {
  await user.click(screen.getByRole('button', { name: knapp }));
  const landvelgere = screen.getAllByRole('combobox', { name: 'Hvilket land skal brukeren oppholde seg i?' });
  await user.type(landvelgere.at(-1)!, land);
  await user.click(await screen.findByRole('option', { name: land }));
  await user.type(screen.getAllByRole('textbox', { name: 'Fra og med dato' }).at(-1)!, fom);
  await user.type(screen.getAllByRole('textbox', { name: 'Til og med dato' }).at(-1)!, tom);
}

const leggTilGodkjentOpphold = (land: string, fom: string, tom: string) =>
  leggTilOpphold('Legg til godkjent opphold', land, fom, tom);

describe('Vurder søknad om AAP under opphold i utlandet', () => {
  let capturedRequest: unknown = null;

  beforeEach(() => {
    capturedRequest = null;
    setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'VURDER_SØKNAD_UTENLANDSOPPHOLD' });
    vi.stubGlobal(
      'EventSource',
      vi.fn().mockImplementation(function () {
        return { close: vi.fn(), addEventListener: vi.fn(), onmessage: null, onerror: null };
      })
    );
    fetchMock.mockResponse(async (req) => {
      if (req.method === 'POST') {
        const body = JSON.parse(await req.text());
        if (body?.behov?.behovstype) capturedRequest = body;
      }
      return JSON.stringify({ type: 'SUCCESS', status: 200, data: {} });
    });
  });

  it('sender nye opphold og begrunnelse med datoer på backendformat', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={tomtGrunnlag} behandlingVersjon={0} readOnly={false} />);

    await velgUtfall('Ja, godkjent');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '22.11.2026');
    expect(screen.getByText('Oppholdets lengde: 22 dager')).toBeVisible();
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Ferie hos familie');
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(capturedRequest).toMatchObject({
      behov: {
        behovstype: '4401',
        utfall: 'GODKJENT',
        nyeGodkjente: [{ land: 'BRA', fom: '2026-11-01', tom: '2026-11-22' }],
        nyeUnderkjente: [],
        begrunnelse: 'Ferie hos familie',
      },
    });
  });

  it('viser feil når et nytt opphold overlapper et vedtatt opphold', async () => {
    render(
      <VurderSøknadUtenlandsopphold grunnlag={grunnlagMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />
    );

    await velgUtfall('Ja, godkjent');
    await leggTilGodkjentOpphold('Brasil', '20.03.2026', '25.03.2026');
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Begrunnelse');
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(
      (await screen.findAllByText('Oppholdet overlapper med et annet opphold (01.03.2026–20.03.2026)'))[0]
    ).toBeVisible();
    expect(capturedRequest).toBeNull();
  });

  it('varsler når godkjente opphold passerer 28 dager i kalenderåret', async () => {
    render(
      <VurderSøknadUtenlandsopphold grunnlag={grunnlagMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />
    );

    await velgUtfall('Ja, godkjent');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '09.11.2026');

    expect(screen.getByText('29 dager')).toBeVisible();
    expect(screen.getByText(/Godkjente opphold i 2026 er til sammen 29 dager/)).toBeVisible();
  });

  it('viser bare listene som hører til utfallet, og sender ikke opphold fra skjulte lister', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={tomtGrunnlag} behandlingVersjon={0} readOnly={false} />);

    expect(screen.queryByRole('button', { name: 'Legg til godkjent opphold' })).not.toBeInTheDocument();
    await velgUtfall('Ja, godkjent');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '05.11.2026');
    await velgUtfall('Nei, ikke godkjent');

    expect(screen.queryByRole('button', { name: 'Legg til godkjent opphold' })).not.toBeInTheDocument();
    await leggTilOpphold('Legg til ikke godkjent opphold', 'Brasil', '01.11.2026', '05.11.2026');
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Til hinder for aktivitet');
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(capturedRequest).toMatchObject({
      behov: {
        utfall: 'UNDERKJENT',
        nyeGodkjente: [],
        nyeUnderkjente: [{ land: 'BRA', fom: '2026-11-01', tom: '2026-11-05' }],
      },
    });
  });

  it('krever minst ett godkjent og ett ikke godkjent opphold ved delvis godkjenning', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={tomtGrunnlag} behandlingVersjon={0} readOnly={false} />);

    await velgUtfall('Delvis godkjent');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '05.11.2026');
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Delvis');
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(
      (
        await screen.findAllByText(
          'Ved delvis godkjenning må du registrere minst ett godkjent og ett ikke godkjent opphold'
        )
      )[0]
    ).toBeVisible();
    expect(capturedRequest).toBeNull();
  });
});

describe('antallDagerIKalenderår', () => {
  it('teller bare dagene innenfor året når oppholdet går over nyttår', () => {
    const overNyttår = { fom: new Date(2026, 11, 20), tom: new Date(2027, 0, 5) };

    expect(antallDagerIKalenderår([overNyttår], 2026)).toBe(12);
    expect(antallDagerIKalenderår([overNyttår], 2027)).toBe(5);
  });
});
