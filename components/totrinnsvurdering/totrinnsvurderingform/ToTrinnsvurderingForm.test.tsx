import { describe, expect, it, vi } from 'vitest';
import { render, screen } from 'lib/test/CustomRender';
import { Behovstype } from 'lib/utils/form';
import { TotrinnsvurderingForm } from 'components/totrinnsvurdering/totrinnsvurderingform/TotrinnsvurderingForm';
import { FatteVedtakGrunnlag, KvalitetssikringGrunnlag, MellomlagretVurderingResponse } from 'lib/types/types';
import { userEvent } from '@testing-library/user-event';
import { FetchResponse } from 'lib/utils/api';
import createFetchMock from 'vitest-fetch-mock';

const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();
const user = userEvent.setup();

const grunnlagUtenVurdering: FatteVedtakGrunnlag = {
  vurderteAvklaringsbehov: [],
  harGjortVilkårsvurderingerPåBehandling: false,
  harTilgangTilÅSaksbehandle: true,
  vurderteAvklaringsbehov: [Behovstype.AVKLAR_SYKDOM_KODE],
  vurderinger: [
    {
      definisjon: Behovstype.AVKLAR_SYKDOM_KODE,
    },
  ],
  historikk: [],
};

const grunnlagMedAlleGodkjent: FatteVedtakGrunnlag = {
  vurderteAvklaringsbehov: [],
  harGjortVilkårsvurderingerPåBehandling: false,
  harTilgangTilÅSaksbehandle: true,
  vurderteAvklaringsbehov: [Behovstype.AVKLAR_SYKDOM_KODE],
  vurderinger: [
    {
      definisjon: Behovstype.AVKLAR_SYKDOM_KODE,
      godkjent: true,
    },
  ],
  historikk: [],
};

describe('totrinnsvurderingform', () => {
  const user = userEvent.setup();

  it('skal ha en overskrift som er en lenke til vilkårsvurderingen', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const overskriftLenke = screen.getByRole('link', {
      name: '§ 11-5 Nedsatt arbeidsevne og krav til årsakssammenheng',
    });
    expect(overskriftLenke).toBeVisible();
    expect(overskriftLenke).toHaveAttribute('href', `/saksbehandling/sak/123/456/SYKDOM#AVKLAR_SYKDOM`);
  });

  it('skal ha en radio group hvor beslutter kan godkjenne eller avslå vurderingen til saksbehandler/veileder', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const godkjennValg = screen.getByRole('radio', { name: /ja/i });
    expect(godkjennValg).toBeVisible();

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    expect(vurderPåNyttValg).toBeVisible();
  });

  it('skal ha en godkjenn-knapp når alle vurderinger er godkjent', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagMedAlleGodkjent}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const knapp = screen.getByRole('button', { name: 'Godkjenn' });
    expect(knapp).toBeVisible();
  });

  it('skal ha en returner-knapp når minst en vurdering er underkjent', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    await user.click(vurderPåNyttValg);

    const knapp = screen.getByRole('button', { name: 'Returner' });
    expect(knapp).toBeVisible();
  });

  it('knappetekst skal være godkjenn og fullfør behandling når kvalitetssikrer fatter vedtaket', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={{ ...grunnlagMedAlleGodkjent, kvalitetssikrerFatterVedtak: true }}
        erKvalitetssikring={true}
        readOnly={false}
      />
    );

    const knapp = screen.getByRole('button', { name: 'Send vedtak om avslag' });
    expect(knapp).toBeVisible();
  });

  it('skal åpne bekreftelsesmodalen når kvalitetssikrer fatter vedtak og alle vilkår er godkjent', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={{ ...grunnlagMedAlleGodkjent, kvalitetssikrerFatterVedtak: true }}
        erKvalitetssikring={true}
        readOnly={false}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send vedtak om avslag' }));
    expect(await screen.findByRole('dialog', { name: 'Send vedtak om avslag til bruker' })).toBeVisible();
  });

  it('skal ikke åpne bekreftelsesmodalen når kvalitetssikrer underkjenner et vilkår', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={{ ...grunnlagMedAlleGodkjent, kvalitetssikrerFatterVedtak: false }}
        erKvalitetssikring={true}
        readOnly={false}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Godkjenn' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('skal dukke opp felt for begrunnelse dersom vurderingen har blitt avslått', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    await user.click(vurderPåNyttValg);

    const begrunnelseFelt = await screen.getByRole('textbox', { name: /begrunnelse for retur/i });
    expect(begrunnelseFelt).toBeVisible();
  });

  it('skal dukke opp felt for å velge grunner for avslag dersom vurderingen har blitt avslått', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    await user.click(vurderPåNyttValg);

    const mangelfullBegrunnelse = screen.getByRole('checkbox', { name: /mangler i vilkårsvurderingen/i });
    const manglendeUtredning = screen.getByRole('checkbox', { name: /mangler i utredning før vilkårsvurderingen/i });
    const feilLovanvendelse = screen.getByRole('checkbox', { name: /feil resultat i vedtaket/i });
    const annet = screen.getByRole('checkbox', {
      name: /annen returårsak/i,
    });

    expect(mangelfullBegrunnelse).toBeVisible();
    expect(manglendeUtredning).toBeVisible();
    expect(feilLovanvendelse).toBeVisible();
    expect(annet).toBeVisible();
  });

  it('skal ha riktige valg i feltet for å velge grunner', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    await user.click(vurderPåNyttValg);

    const grunnerFelt = screen.getByRole('group', { name: /returårsak/i });
    expect(grunnerFelt).toBeVisible();
  });

  it('skal dukke opp feilmelding hvis begrunnelse ikke har blitt besvart ved innsending', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    await user.click(vurderPåNyttValg);

    const knapp = screen.getByRole('button', { name: 'Returner' });
    await user.click(knapp);

    const errorMessage = screen.getByText('Du må gi en begrunnelse');
    expect(errorMessage).toBeVisible();
  });

  it('skal dukke opp feilmelding hvis ingen grunn har blitt valgt ved innsending', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    await user.click(vurderPåNyttValg);

    const knapp = screen.getByRole('button', { name: 'Returner' });
    await user.click(knapp);

    const errorMessage = await screen.getByText('Du må oppgi en årsak');
    expect(errorMessage).toBeVisible();
  });

  it('gir feilmelding hvis man velger en grunn for så å fjerne den igjen', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const vurderPåNyttValg = screen.getByRole('radio', { name: /nei/i });
    await user.click(vurderPåNyttValg);

    const begrunnelse = screen.getByRole('textbox', { name: 'Begrunnelse for retur' });
    await user.type(begrunnelse, 'En grunn');
    const mangelfullBegrunnelse = screen.getByRole('checkbox', { name: 'Mangler i vilkårsvurderingen' });

    // Feilen kommer dersom man velger en grunn, for så å fjerne avkryssningen igjen
    await user.click(mangelfullBegrunnelse);
    expect(mangelfullBegrunnelse).toBeChecked();
    await user.click(mangelfullBegrunnelse);
    expect(mangelfullBegrunnelse).not.toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Returner' }));
    expect(screen.getByText('Du må oppgi en årsak')).toBeVisible();
  });

  it('skal vise en feilmelding dersom det ikke har blitt gjort noen totrinnsvurdering og man prøver å send inn vurderingene', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenVurdering}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );

    const sendInnButton = screen.getByRole('button', { name: 'Godkjenn' });
    expect(screen.queryByText('Du må gjøre minst én vurdering.')).not.toBeInTheDocument();

    await user.click(sendInnButton);

    expect(screen.getByText('Du må gjøre minst én vurdering.')).toBeInTheDocument();
  });

  it('skal vise en feilmelding dersom det er vurdering(er) som ikke er tatt stilling til og forrige vurdering er godkjent', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={{
          ...grunnlagUtenVurdering,
          vurderinger: [...grunnlagUtenVurdering.vurderinger, { definisjon: Behovstype.AVKLAR_OPPFØLGINGSBEHOV_NAY }],
        }}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );
    const radioJa = screen.getAllByRole('radio', { name: /ja/i });
    await user.click(radioJa[0]);

    const sendInnButton = screen.getByRole('button', { name: 'Godkjenn' });
    await user.click(sendInnButton);

    expect(
      screen.getByText('Du må ta stilling til alle vilkårsvurderinger hvis du ikke underkjenner.')
    ).toBeInTheDocument();
  });

  it('skal ikke vise vise en feilmelding dersom det er flere vurderinger og man underkjenner kun den første', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={{
          ...grunnlagUtenVurdering,
          vurderinger: [...grunnlagUtenVurdering.vurderinger, { definisjon: Behovstype.AVKLAR_OPPFØLGINGSBEHOV_NAY }],
        }}
        erKvalitetssikring={false}
        readOnly={false}
      />
    );
    const radioJa = screen.getAllByRole('radio', { name: /nei/i });
    await user.click(radioJa[0]);

    const sendInnButton = screen.getByRole('button', { name: 'Returner' });
    await user.click(sendInnButton);

    expect(screen.queryByText('Du må gjøre minst én vurdering.')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Du må ta stilling til alle vilkårsvurderinger hvis ikke du underkjenner.')
    ).not.toBeInTheDocument();
  });
});

it('skal vise en feilmelding dersom hastemarkeringsboksen ikke blir vurdert mens alt annet er godkjent', async () => {
  render(
    <TotrinnsvurderingForm
      behandlingsversjon={1}
      grunnlag={{
        ...grunnlagUtenVurdering,
        vurderinger: [...grunnlagUtenVurdering.vurderinger, { definisjon: Behovstype.AVKLAR_OPPFØLGINGSBEHOV_NAY }],
      }}
      erKvalitetssikring={true}
      readOnly={false}
      hastemarkering={{
        begrunnelse: 'Avtalt mellom ledere',
        markeringType: 'HASTER',
        opprettetAv: null,
        opprettetAvNavn: null,
        opprettetTidspunkt: Date.now().toString(),
      }}
    />
  );
  const radioJa = screen.getAllByRole('radio', { name: /ja/i });
  await user.click(radioJa[0]);
  await user.click(radioJa[1]);

  const sendInnButton = screen.getByRole('button', { name: 'Godkjenn' });
  await user.click(sendInnButton);

  expect(screen.queryByText('Du må gjøre minst én vurdering.')).not.toBeInTheDocument();
  expect(
    screen.queryByText('Du må ta stilling til om hastemarkeringen skal følge behandlingen videre.')
  ).toBeInTheDocument();
});

it('skal ikke vise en feilmelding dersom hastemarkeringsboksen ikke blir vurdert hvis kun en av to tidligere vurderinger er vurdert og den siste er godkjent', async () => {
  render(
    <TotrinnsvurderingForm
      behandlingsversjon={1}
      grunnlag={{
        ...grunnlagUtenVurdering,
        vurderinger: [...grunnlagUtenVurdering.vurderinger, { definisjon: Behovstype.AVKLAR_OPPFØLGINGSBEHOV_NAY }],
      }}
      erKvalitetssikring={true}
      readOnly={false}
      hastemarkering={{
        begrunnelse: 'Avtalt mellom ledere',
        markeringType: 'HASTER',
        opprettetAv: null,
        opprettetAvNavn: null,
        opprettetTidspunkt: Date.now().toString(),
      }}
    />
  );
  const radioJa = screen.getAllByRole('radio', { name: /ja/i });
  await user.click(radioJa[0]);

  const sendInnButton = screen.getByRole('button', { name: 'Godkjenn' });
  await user.click(sendInnButton);

  expect(
    screen.getByText('Du må ta stilling til alle vilkårsvurderinger hvis du ikke underkjenner.')
  ).toBeInTheDocument();
  expect(screen.queryByText('Du må gjøre minst én vurdering.')).not.toBeInTheDocument();
  expect(
    screen.queryByText('Du må ta stilling til om hastemarkeringen skal følge behandlingen videre.')
  ).not.toBeInTheDocument();
});

describe('Totrinnsvurdering av vedtaksbrev', () => {
  const grunnlaget: FatteVedtakGrunnlag = {
    vurderteAvklaringsbehov: [],
    harGjortVilkårsvurderingerPåBehandling: false,
    harTilgangTilÅSaksbehandle: true,
    vurderteAvklaringsbehov: [Behovstype.SYKDOMSVURDERING_BREV_KODE],
    vurderinger: [
      {
        definisjon: Behovstype.SYKDOMSVURDERING_BREV_KODE,
      },
    ],
    historikk: [],
  };

  const grunnlagMedEndringSidenSist: KvalitetssikringGrunnlag = {
    harGjortVilkårsvurderingerPåBehandling: false,
    harTilgangTilÅSaksbehandle: true,
    vurderinger: [
      {
        definisjon: Behovstype.SYKDOMSVURDERING_BREV_KODE,
        endretSidenSist: true,
      },
    ],
    historikk: [],
    kvalitetssikrerFatterVedtak: false,
  };

  const grunnlagUtenEndringSidenSist: KvalitetssikringGrunnlag = {
    harGjortVilkårsvurderingerPåBehandling: false,
    harTilgangTilÅSaksbehandle: true,
    vurderinger: [
      {
        definisjon: Behovstype.SYKDOMSVURDERING_BREV_KODE,
        endretSidenSist: false,
      },
    ],
    historikk: [],
    kvalitetssikrerFatterVedtak: false,
  };
  it('har en egen beskrivelse for kvalitetssikring av vedtaksbrev', () => {
    render(
      <TotrinnsvurderingForm behandlingsversjon={1} grunnlag={grunnlaget} erKvalitetssikring={true} readOnly={false} />
    );
    expect(screen.getByText('Godkjenner du begrunnelsen?')).toBeVisible();
  });

  it('har egne grunner for retur', async () => {
    render(
      <TotrinnsvurderingForm behandlingsversjon={1} grunnlag={grunnlaget} erKvalitetssikring={true} readOnly={false} />
    );

    await user.click(screen.getByRole('radio', { name: /Nei/ }));

    expect(screen.getByRole('checkbox', { name: /Skrivefeil/ })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: /For detaljerte beskrivelser/ })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: /Ikke individuell og konkret nok/ })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: /Annen returårsak/ })).toBeVisible();
  });

  it('skal vise at vurdering er endret siden forrige retur', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagMedEndringSidenSist}
        erKvalitetssikring={true}
        readOnly={false}
      />
    );
    expect(screen.getByText('Vurderingen er endret siden forrige retur')).toBeVisible();
  });

  it('skal vise at vurdering ikke endret siden forrige retur', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        grunnlag={grunnlagUtenEndringSidenSist}
        erKvalitetssikring={true}
        readOnly={false}
      />
    );
    expect(screen.getByText('Ingen endring siden forrige retur')).toBeVisible();
  });
});

describe('mellomlagring', () => {
  const mellomlagring: MellomlagretVurderingResponse = {
    mellomlagretVurdering: {
      avklaringsbehovkode: Behovstype.KVALITETSSIKRING_KODE,
      behandlingId: { id: 1 },
      data: '{"totrinnsvurderinger":[{"definisjon":"5003","godkjent":"false","begrunnelse":"Dette er min vurdering som er mellomlagret","grunner":[],"årsakFritekst":""}]}',
      vurdertDato: '2025-08-21T12:00:00.000',
      vurdertAv: 'Jan T. Loven',
    },
  };

  const grunnlagMedVurdering: FatteVedtakGrunnlag = {
    vurderteAvklaringsbehov: [],
    harGjortVilkårsvurderingerPåBehandling: false,
    harTilgangTilÅSaksbehandle: true,
    vurderteAvklaringsbehov: [Behovstype.AVKLAR_SYKDOM_KODE],
    historikk: [],
    vurderinger: [
      {
        definisjon: Behovstype.AVKLAR_SYKDOM_KODE,
        begrunnelse: 'Dette er min vurdering som er bekreftet',
        godkjent: false,
      },
    ],
  };

  it('Skal vise en tekst om hvem som har gjort vurderingen dersom det finnes en mellomlagring', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={false}
        erKvalitetssikring={false}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );
    const tekst = screen.getByText('Utkast lagret 21.08.2025 12:00 (Jan T. Loven)');
    expect(tekst).toBeVisible();
  });

  it('Skal ikke vise tekst om hvem som har gjort mellomlagring dersom bruker trykker på slett mellomlagring', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={false}
        erKvalitetssikring={false}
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
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={false}
        erKvalitetssikring={false}
        grunnlag={grunnlagMedVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    const begrunnelseFelt = screen.getByRole('textbox', {
      name: 'Begrunnelse for retur',
    });

    expect(begrunnelseFelt).toHaveValue('Dette er min vurdering som er mellomlagret');
  });

  it('Skal bare bruke mellomlagrede vurderinger som finnes i grunnlaget, og ta med nye vurderinger fra grunnlaget', () => {
    const grunnlagMedNyVurdering = {
      ...grunnlagMedVurdering,
      vurderinger: [...grunnlagMedVurdering.vurderinger, { definisjon: Behovstype.AVKLAR_BISTANDSBEHOV_KODE }],
    };
    const mellomlagringMedUtdatertVurdering = {
      ...mellomlagring.mellomlagretVurdering!,
      data: '{"totrinnsvurderinger":[{"definisjon":"5003","godkjent":"false","begrunnelse":"Dette er min vurdering som er mellomlagret","grunner":[],"årsakFritekst":""},{"definisjon":"5004","godkjent":"false","begrunnelse":"Utdatert vurdering","grunner":[],"årsakFritekst":""}]}',
    };

    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={false}
        erKvalitetssikring={false}
        grunnlag={grunnlagMedNyVurdering}
        initialMellomlagretVurdering={mellomlagringMedUtdatertVurdering}
      />
    );

    expect(
      screen.getByRole('link', { name: '§ 11-6 Behov for bistand til å skaffe seg eller beholde arbeid' })
    ).toBeVisible();
    expect(
      screen.queryByRole('link', { name: '§ 11-23 andre ledd. Arbeidsevne som ikke er utnyttet' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Begrunnelse for retur' })).toHaveValue(
      'Dette er min vurdering som er mellomlagret'
    );
  });

  it('Skal bruke bekreftet vurdering fra grunnlag som defaultValue i skjema dersom mellomlagring ikke finnes', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={false}
        erKvalitetssikring={false}
        grunnlag={grunnlagMedVurdering}
      />
    );

    const begrunnelseFelt = screen.getByRole('textbox', {
      name: 'Begrunnelse for retur',
    });

    expect(begrunnelseFelt).toHaveValue('Dette er min vurdering som er bekreftet');
  });

  it('Skal resette skjema til tomt skjema dersom det ikke finnes en bekreftet vurdering og bruker sletter mellomlagring', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={false}
        erKvalitetssikring={false}
        grunnlag={grunnlagUtenVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    await user.type(screen.getByRole('textbox', { name: 'Begrunnelse for retur' }), ' her er ekstra tekst');

    expect(screen.getByRole('textbox', { name: 'Begrunnelse for retur' })).toHaveValue(
      'Dette er min vurdering som er mellomlagret her er ekstra tekst'
    );

    const slettKnapp = screen.getByRole('button', { name: 'Slett utkast' });

    await user.click(slettKnapp);

    expect(screen.queryByRole('textbox', { name: 'Begrunnelse for retur' })).not.toBeInTheDocument();
  });

  it('Skal resette skjema til bekreftet vurdering dersom det finnes en bekreftet vurdering og bruker sletter mellomlagring', async () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={false}
        erKvalitetssikring={false}
        grunnlag={grunnlagMedVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    await user.type(screen.getByRole('textbox', { name: 'Begrunnelse for retur' }), ' her er ekstra tekst');

    expect(screen.getByRole('textbox', { name: 'Begrunnelse for retur' })).toHaveValue(
      'Dette er min vurdering som er mellomlagret her er ekstra tekst'
    );

    const slettKnapp = screen.getByRole('button', { name: 'Slett utkast' });

    await user.click(slettKnapp);

    expect(screen.getByRole('textbox', { name: 'Begrunnelse for retur' })).toHaveValue(
      'Dette er min vurdering som er bekreftet'
    );
  });

  it('Skal ikke være mulig å slette mellomlagring hvis det er readOnly', () => {
    render(
      <TotrinnsvurderingForm
        behandlingsversjon={1}
        readOnly={true}
        erKvalitetssikring={false}
        grunnlag={grunnlagMedVurdering}
        initialMellomlagretVurdering={mellomlagring.mellomlagretVurdering}
      />
    );

    const slettKnapp = screen.queryByRole('button', { name: 'Slett utkast' });
    expect(slettKnapp).not.toBeInTheDocument();
  });
});
