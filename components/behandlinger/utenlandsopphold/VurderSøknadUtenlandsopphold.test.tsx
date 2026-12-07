import { userEvent } from '@testing-library/user-event';
import { render, screen, within } from 'lib/test/CustomRender';
import { SøknadOmUtenlandsoppholdGrunnlag } from 'lib/types/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import createFetchMock from 'vitest-fetch-mock';
import { defaultFlytResponse, setMockFlytResponse } from 'vitestSetup';

import { antallDagerIKalenderår } from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { VurderSøknadUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VurderSøknadUtenlandsopphold';

const user = userEvent.setup();
const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();

const tomtGrunnlag: SøknadOmUtenlandsoppholdGrunnlag = {
  harTilgangTilÅSaksbehandle: true,
  kanEndreVedtatte: false,
  vedtatteGodkjente: [],
  vedtatteUnderkjente: [],
  vedtatteBegrunnelser: [],
  nyeGodkjente: [],
  nyeUnderkjente: [],
  slettedeGodkjente: [],
  slettedeUnderkjente: [],
  journalpostId: null,
  behandledeSøknaderOmUtenlandsoppholdJournalpostIder: [],
  ubehandledeSøknaderOmUtenlandsoppholdJournalpostIder: [],
};

const grunnlagMedVedtattOpphold: SøknadOmUtenlandsoppholdGrunnlag = {
  ...tomtGrunnlag,
  vedtatteGodkjente: [{ land: 'ESP', fom: '2026-03-01', tom: '2026-03-20', vurderingerMeta: {} }],
};

const manuellMedVedtattOpphold: SøknadOmUtenlandsoppholdGrunnlag = {
  ...grunnlagMedVedtattOpphold,
  kanEndreVedtatte: true,
};

async function velgUtfall(utfall: 'Ja, godkjent' | 'Nei, ikke godkjent' | 'Delvis godkjent' | 'Skal ikke vurderes') {
  await user.click(screen.getByRole('radio', { name: utfall }));
}

const skjemaKnapp = () => screen.getByRole('button', { name: /^(Bekreft|Lagre .*|Send vedtak .*)$/ });

async function send() {
  const knapp = skjemaKnapp();
  await user.click(knapp);
  const dialog = await screen.findByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: knapp.textContent }));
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

async function endreVedtattOpphold() {
  await user.click(screen.getByRole('radio', { name: 'Endre på eksisterende opphold' }));
  await user.click(screen.getByRole('checkbox', { name: /^Endre opphold i Spania/ }));
}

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
    await send();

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
    await user.click(skjemaKnapp());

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
    await leggTilOpphold('Legg til ikke-godkjent opphold', 'Brasil', '01.11.2026', '05.11.2026');
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Til hinder for aktivitet');
    await send();

    expect(capturedRequest).toMatchObject({
      behov: {
        utfall: 'UNDERKJENT',
        nyeGodkjente: [],
        nyeUnderkjente: [{ land: 'BRA', fom: '2026-11-01', tom: '2026-11-05' }],
      },
    });
  });

  it('krever minst ett godkjent og ett ikke-godkjent opphold ved delvis godkjenning', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={tomtGrunnlag} behandlingVersjon={0} readOnly={false} />);

    await velgUtfall('Delvis godkjent');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '05.11.2026');
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Delvis');
    await user.click(skjemaKnapp());

    expect(
      (
        await screen.findAllByText(
          'Ved delvis godkjenning må du registrere minst ett godkjent og ett ikke-godkjent opphold'
        )
      )[0]
    ).toBeVisible();
    expect(capturedRequest).toBeNull();
  });

  it('viser tidligere opphold uten mulighet til å endre dem i en behandling fra søknad', async () => {
    render(
      <VurderSøknadUtenlandsopphold grunnlag={grunnlagMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />
    );

    expect(screen.queryByRole('radio', { name: 'Endre på eksisterende opphold' })).not.toBeInTheDocument();
    await user.click(within(screen.getByRole('region', { name: 'Tidligere opphold' })).getByRole('button'));
    expect(screen.getByRole('cell', { name: 'Spania' })).toBeVisible();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('viser tidligere opphold før årsak er valgt i en manuell behandling', () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    expect(screen.getByRole('radio', { name: 'Registrer et nytt opphold' })).not.toBeChecked();
    expect(screen.getByRole('region', { name: 'Tidligere opphold' })).toBeVisible();
  });

  it('sender sletting av det vedtatte oppholdet og den endrede versjonen ved endring', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    await endreVedtattOpphold();
    expect(screen.queryByRole('radio', { name: 'Ja, godkjent' })).not.toBeInTheDocument();
    const tom = screen.getByRole('textbox', { name: 'Til og med' });
    await user.clear(tom);
    await user.type(tom, '15.03.2026');
    await user.click(screen.getByRole('radio', { name: 'Ikke godkjent' }));
    await user.type(screen.getByRole('textbox', { name: 'Begrunnelse' }), 'Feil dato');
    await send();

    expect(capturedRequest).toMatchObject({
      behov: {
        utfall: 'ENDRET',
        nyeGodkjente: [],
        nyeUnderkjente: [{ land: 'ESP', fom: '2026-03-01', tom: '2026-03-15' }],
        slettede: ['2026-03-01'],
        begrunnelse: 'Feil dato',
      },
    });
  });

  it('sender bare sletting når et vedtatt opphold slettes', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    await endreVedtattOpphold();
    await user.click(screen.getByRole('checkbox', { name: 'Slett oppholdet' }));
    expect(screen.queryByRole('textbox', { name: 'Til og med' })).not.toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Begrunnelse' }), 'Reiste ikke');
    await send();

    expect(capturedRequest).toMatchObject({
      behov: { utfall: 'ENDRET', nyeGodkjente: [], nyeUnderkjente: [], slettede: ['2026-03-01'] },
    });
  });

  it('krever at minst ett tidligere opphold velges ved endring', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    await user.click(screen.getByRole('radio', { name: 'Endre på eksisterende opphold' }));
    await user.type(screen.getByRole('textbox', { name: 'Begrunnelse' }), 'Endring');
    await user.click(skjemaKnapp());

    expect((await screen.findAllByText('Du må velge minst ett tidligere opphold som skal endres'))[0]).toBeVisible();
    expect(capturedRequest).toBeNull();
  });

  it('beholder allerede gjorte endringer når alle opphold velges', async () => {
    const grunnlag: SøknadOmUtenlandsoppholdGrunnlag = {
      ...manuellMedVedtattOpphold,
      vedtatteGodkjente: [
        { land: 'ESP', fom: '2026-03-01', tom: '2026-03-20', vurderingerMeta: {} },
        { land: 'ESP', fom: '2026-11-01', tom: '2026-11-10', vurderingerMeta: {} },
      ],
    };
    render(<VurderSøknadUtenlandsopphold grunnlag={grunnlag} behandlingVersjon={0} readOnly={false} />);

    await user.click(screen.getByRole('radio', { name: 'Endre på eksisterende opphold' }));
    await user.click(screen.getByRole('checkbox', { name: /^Endre opphold i Spania 01\.03\.2026/ }));
    const tom = screen.getByRole('textbox', { name: 'Til og med' });
    await user.clear(tom);
    await user.type(tom, '15.03.2026');
    await user.click(screen.getByRole('checkbox', { name: /Velg alle/ }));

    expect(
      screen.getAllByRole('textbox', { name: 'Til og med' }).map((felt) => (felt as HTMLInputElement).value)
    ).toEqual(['15.03.2026', '10.11.2026']);
  });

  it('krever årsak i en manuell behandling', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    expect(screen.queryByRole('radio', { name: 'Ja, godkjent' })).not.toBeInTheDocument();
    await user.click(skjemaKnapp());

    expect((await screen.findAllByText('Du må velge årsak'))[0]).toBeVisible();
    expect(capturedRequest).toBeNull();
  });

  it('krever minst ett opphold ved godkjenning', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={tomtGrunnlag} behandlingVersjon={0} readOnly={false} />);

    await velgUtfall('Ja, godkjent');
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Begrunnelse');
    await user.click(skjemaKnapp());

    expect((await screen.findAllByText('Du må registrere minst ett godkjent opphold'))[0]).toBeVisible();
    expect(capturedRequest).toBeNull();
  });

  it('sender skal ikke vurderes uten opphold', async () => {
    render(
      <VurderSøknadUtenlandsopphold grunnlag={grunnlagMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />
    );

    await velgUtfall('Skal ikke vurderes');
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Ingenting å endre');
    await send();

    expect(capturedRequest).toMatchObject({
      behov: {
        utfall: 'SKAL_IKKE_VURDERES',
        nyeGodkjente: [],
        nyeUnderkjente: [],
        slettede: [],
        begrunnelse: 'Ingenting å endre',
      },
    });
  });
});

describe('antallDagerIKalenderår', () => {
  it('teller bare dagene innenfor året når oppholdet går over nyttår', () => {
    const overNyttår = { fom: new Date(2026, 11, 20), tom: new Date(2027, 0, 5) };

    expect(antallDagerIKalenderår([overNyttår], 2026)).toBe(12);
    expect(antallDagerIKalenderår([overNyttår], 2027)).toBe(5);
  });
});

describe('løst endring av vedtatte opphold', () => {
  it('viser slettede og nye opphold hver for seg, med dager etter endringen', () => {
    const afghanistan = { land: 'AFG', fom: '2026-03-01', tom: '2026-03-10', vurderingerMeta: {} };
    const thailand = { land: 'THA', fom: '2026-11-01', tom: '2026-11-10', vurderingerMeta: {} };
    const grunnlag: SøknadOmUtenlandsoppholdGrunnlag = {
      ...tomtGrunnlag,
      kanEndreVedtatte: true,
      vedtatteGodkjente: [afghanistan, thailand],
      slettedeGodkjente: [afghanistan, thailand],
      nyeGodkjente: [{ ...thailand, tom: '2026-11-05' }],
      begrunnelse: { begrunnelse: 'Endring', utfall: 'ENDRET', vurderingerMeta: {} },
    };

    render(<VurderSøknadUtenlandsopphold grunnlag={grunnlag} behandlingVersjon={0} readOnly={true} />);

    const slettede = within(screen.getByRole('heading', { name: 'Slettede opphold' }).parentElement!);
    expect(slettede.getByText('01.03.2026–10.03.2026')).toBeVisible();
    expect(slettede.getByText('01.11.2026–10.11.2026')).toBeVisible();
    const nye = within(screen.getByRole('heading', { name: 'Nye opphold' }).parentElement!);
    expect(nye.getByText('01.11.2026–05.11.2026')).toBeVisible();
    expect(nye.queryByText('01.03.2026–10.03.2026')).not.toBeInTheDocument();
    expect(screen.getByText('Antall dager godkjent i 2026').parentElement).toHaveTextContent('5 dager');
  });
});
