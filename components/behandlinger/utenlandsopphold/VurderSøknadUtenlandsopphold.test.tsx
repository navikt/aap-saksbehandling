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

async function velgUtfall(
  utfall: 'Ja, for hele perioden' | 'Ja, for deler av perioden' | 'Nei' | 'Skal ikke vurderes (brukeren får ikke brev)'
) {
  await user.click(screen.getByRole('radio', { name: utfall }));
}

const skjemaKnapp = () => screen.getByRole('button', { name: /^(Bekreft|Lagre .*|Send vedtak .*)$/ });

async function send() {
  const knapp = skjemaKnapp();
  await user.click(knapp);
  const dialog = await screen.findByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: knapp.textContent }));
}

async function leggTilGodkjentOpphold(land: string, fom: string, tom: string) {
  const landvelgere = screen.getAllByRole('combobox', { name: 'I hvilket land søker brukeren opphold?' });
  const landvelger = landvelgere[0];
  await user.type(landvelger, land);
  const listeId = landvelger.getAttribute('aria-controls')!;
  const liste = document.getElementById(listeId)!;
  await user.click(await within(liste).findByRole('option', { name: land }));
  await user.type(screen.getAllByRole('textbox', { name: 'Fra og med dato' })[0], fom);
  await user.type(screen.getAllByRole('textbox', { name: 'Til og med dato' })[0], tom);
}

async function endreVedtattOpphold() {
  await user.click(screen.getByRole('radio', { name: 'Nei, endre tidligere opphold' }));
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

    await velgUtfall('Ja, for hele perioden');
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

    await velgUtfall('Ja, for hele perioden');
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

    await velgUtfall('Ja, for hele perioden');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '09.11.2026');

    expect(screen.getByText('29 dager')).toBeVisible();
    expect(screen.getByText(/Godkjente opphold i 2026 er til sammen 29 dager/)).toBeVisible();
  });

  it('viser bare listene som hører til utfallet, og sender ikke opphold fra skjulte lister', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={tomtGrunnlag} behandlingVersjon={0} readOnly={false} />);

    expect(screen.queryByRole('region', { name: 'Registrer godkjent opphold' })).not.toBeInTheDocument();
    await velgUtfall('Ja, for hele perioden');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '05.11.2026');
    await velgUtfall('Nei');

    expect(screen.queryByRole('region', { name: 'Registrer godkjent opphold' })).not.toBeInTheDocument();
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '05.11.2026');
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

  it('krever minst ett godkjent og ett avslått opphold ved delvis godkjenning', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={tomtGrunnlag} behandlingVersjon={0} readOnly={false} />);

    await velgUtfall('Ja, for deler av perioden');
    await leggTilGodkjentOpphold('Brasil', '01.11.2026', '05.11.2026');
    await user.click(
      within(screen.getByRole('region', { name: 'Registrer avslått opphold' })).getByRole('button', {
        name: 'Fjern opphold',
      })
    );
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Delvis');
    await user.click(skjemaKnapp());

    expect(
      (
        await screen.findAllByText('Ved delvis godkjenning må du registrere minst ett godkjent og ett avslått opphold')
      )[0]
    ).toBeVisible();
    expect(capturedRequest).toBeNull();
  });

  it('viser tidligere opphold uten mulighet til å endre dem i en behandling fra søknad', async () => {
    render(
      <VurderSøknadUtenlandsopphold grunnlag={grunnlagMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />
    );

    expect(screen.queryByRole('radio', { name: 'Nei, endre tidligere opphold' })).not.toBeInTheDocument();
    await user.click(within(screen.getByRole('region', { name: 'Tidligere opphold' })).getByRole('button'));
    expect(screen.getByRole('cell', { name: 'Spania' })).toBeVisible();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('viser tidligere opphold før årsak er valgt i en manuell behandling', () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    expect(screen.getByRole('radio', { name: 'Ja, registrer nytt opphold' })).not.toBeChecked();
    expect(screen.getByRole('region', { name: 'Tidligere opphold' })).toBeVisible();
  });

  it('sender sletting av det vedtatte oppholdet og den endrede versjonen ved endring', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    await endreVedtattOpphold();
    expect(screen.queryByRole('radio', { name: 'Ja, for hele perioden' })).not.toBeInTheDocument();
    const tom = screen.getByRole('textbox', { name: 'Til og med dato' });
    await user.clear(tom);
    await user.type(tom, '15.03.2026');
    await user.click(screen.getByRole('radio', { name: 'Nei' }));
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Feil dato');
    await send();

    expect(capturedRequest).toMatchObject({
      behov: {
        utfall: 'ENDRET',
        nyeGodkjente: [],
        nyeUnderkjente: [{ land: 'ESP', fom: '2026-03-01', tom: '2026-03-15' }],
        slettede: [{ godkjent: true, land: 'ESP', fom: '2026-03-01', tom: '2026-03-20' }],
        begrunnelse: 'Feil dato',
      },
    });
  });

  it('sender bare sletting når et vedtatt opphold slettes', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    await endreVedtattOpphold();
    await user.click(screen.getByRole('checkbox', { name: 'Slett oppholdet (bruker får ikke brev)' }));
    expect(screen.queryByRole('textbox', { name: 'Til og med dato' })).not.toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Skriv en begrunnelse' }), 'Reiste ikke');
    await send();

    expect(capturedRequest).toMatchObject({
      behov: {
        utfall: 'ENDRET',
        nyeGodkjente: [],
        nyeUnderkjente: [],
        slettede: [{ godkjent: true, land: 'ESP', fom: '2026-03-01', tom: '2026-03-20' }],
      },
    });
  });

  it('krever at minst ett tidligere opphold velges ved endring', async () => {
    render(<VurderSøknadUtenlandsopphold grunnlag={manuellMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />);

    await user.click(screen.getByRole('radio', { name: 'Nei, endre tidligere opphold' }));
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Endring');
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

    await user.click(screen.getByRole('radio', { name: 'Nei, endre tidligere opphold' }));
    await user.click(screen.getByRole('checkbox', { name: /^Endre opphold i Spania 01\.03\.2026/ }));
    const tom = screen.getByRole('textbox', { name: 'Til og med dato' });
    await user.clear(tom);
    await user.type(tom, '15.03.2026');
    await user.click(screen.getByRole('checkbox', { name: /Velg alle/ }));

    expect(
      screen.getAllByRole('textbox', { name: 'Til og med dato' }).map((felt) => (felt as HTMLInputElement).value)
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

    await velgUtfall('Ja, for hele perioden');
    await user.click(screen.getByRole('button', { name: 'Fjern opphold' }));
    await user.type(screen.getByRole('textbox', { name: 'Individuell begrunnelse' }), 'Begrunnelse');
    await user.click(skjemaKnapp());

    expect((await screen.findAllByText('Du må registrere minst ett godkjent opphold'))[0]).toBeVisible();
    expect(capturedRequest).toBeNull();
  });

  it('sender skal ikke vurderes uten opphold', async () => {
    render(
      <VurderSøknadUtenlandsopphold grunnlag={grunnlagMedVedtattOpphold} behandlingVersjon={0} readOnly={false} />
    );

    await velgUtfall('Skal ikke vurderes (brukeren får ikke brev)');
    await user.type(screen.getByRole('textbox', { name: 'Skriv en begrunnelse' }), 'Ingenting å endre');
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
