import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from 'lib/test/CustomRender';
import { ComponentProps } from 'react';
import { EtableringAvEgenVirksomhet as Kort } from './EtableringAvEgenVirksomhet';
import { EtableringEgenVirksomhetGrunnlagResponse, EtableringEgenVirksomhetVurderingResponse } from 'lib/types/types';
import { userEvent } from '@testing-library/user-event';
import { defaultFlytResponse, setMockFlytResponse } from 'vitestSetup';
import { getDefaultValuesFromGrunnlag } from './etablering-av-egen-virksomhet-utils';
import * as clientApi from 'lib/clientApi';
import { JaEllerNei } from 'lib/utils/form';

const løsAvklaringsbehov = vi.fn();

vi.mock('hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov', () => ({
  useLøsAvklaringsbehov: () => ({
    løsAvklaringsbehovError: undefined,
    løsAvklaringsbehovStatus: undefined,
    løsAvklaringsbehovIsLoading: false,
    løsAvklaringsbehov,
  }),
}));

const user = userEvent.setup();

const EtableringAvEgenVirksomhet = (
  props: Partial<Pick<ComponentProps<typeof Kort>, 'innsendingVersjon'>> &
    Omit<ComponentProps<typeof Kort>, 'innsendingVersjon'>
) => <Kort innsendingVersjon="V1" {...props} />;

const tomtGrunnlag: EtableringEgenVirksomhetGrunnlagResponse = {
  ikkeRelevantePerioder: [],
  nyeVurderinger: [],
  sisteVedtatteVurderinger: [],
  harTilgangTilÅSaksbehandle: true,
  behøverVurderinger: [],
  kanVurderes: [],
  vurderingerMeta: {},
};

const avslagFraBackend: EtableringEgenVirksomhetVurderingResponse = {
  versjon: 'V0',
  fom: '2025-01-01',
  begrunnelse: 'Vurdert som ikke oppfylt av backend',
  virksomhetErNy: true,
  foreliggerFagligVurdering: true,
  brukerEierVirksomheten: 'EIER_MINST_50_PROSENT',
  kanFøreTilSelvforsørget: true,
  oppfylt: false,
  oppstartsPeriode: [],
  utviklingsPeriode: [],
  virksomhetNavn: 'Min virksomhet',
  vurderingerMeta: {},
};

const oppfyltVurderingMedPerioder: EtableringEgenVirksomhetVurderingResponse = {
  ...avslagFraBackend,
  oppfylt: true,
  utviklingsPeriode: [{ fom: '2025-01-01', tom: '2025-01-02' }],
  oppstartsPeriode: [{ fom: '2025-01-01', tom: '2025-01-02' }],
};

const oppfyltV1Vurdering: EtableringEgenVirksomhetVurderingResponse = {
  ...oppfyltVurderingMedPerioder,
  versjon: 'V1',
  fom: '2025-02-01',
  fase: 'OPPSTART',
  jobberBrukerAktivMedVirksomheten: true,
  erRegistrertINødvendigeOffentligeRegister: true,
};

describe('EtableringAvEgenVirksomhet', () => {
  beforeEach(() => {
    setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'ETABLERING_EGEN_VIRKSOMHET' });
    løsAvklaringsbehov.mockReset();
  });

  it.each([{}, { vurderinger: null }])('kan åpne og bekrefte et utkast uten vurderinger: %j', async (data) => {
    render(
      <EtableringAvEgenVirksomhet
        grunnlag={tomtGrunnlag}
        readOnly={false}
        behandlingVersjon={0}
        initialMellomlagretVurdering={{
          avklaringsbehovkode: '5058',
          behandlingId: { id: 1 },
          data: JSON.stringify(data),
          vurdertAv: 'Saksbehandler',
          vurdertDato: '2025-02-01T12:00:00',
        }}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(løsAvklaringsbehov).toHaveBeenCalledWith(
      expect.objectContaining({
        behov: expect.objectContaining({ løsningerForPerioder: [] }),
      }),
      expect.any(Function)
    );
  });

  it('bruker V1-skjemaet for en ny vurdering', async () => {
    render(<EtableringAvEgenVirksomhet grunnlag={tomtGrunnlag} readOnly={false} behandlingVersjon={0} />);

    await user.click(screen.getByRole('button', { name: 'Legg til ny vurdering' }));

    expect(screen.getByRole('radiogroup', { name: 'Jobber bruker aktivt med å etablere virksomheten?' })).toBeVisible();
    expect(
      screen.queryByRole('radiogroup', { name: 'Foreligger det en næringsfaglig vurdering?' })
    ).not.toBeInTheDocument();
  });

  it.each(['V0', 'V1'] as const)(
    'viser vedtatt V0 og lagret V1 uavhengig av innsendingsversjon %s',
    async (innsendingVersjon) => {
      render(
        <EtableringAvEgenVirksomhet
          grunnlag={{
            ...tomtGrunnlag,
            sisteVedtatteVurderinger: [oppfyltVurderingMedPerioder],
            nyeVurderinger: [oppfyltV1Vurdering],
          }}
          readOnly={true}
          behandlingVersjon={0}
          innsendingVersjon={innsendingVersjon}
        />
      );

      await user.click(screen.getByRole('button', { name: /1\. januar 2025/ }));
      await user.click(screen.getByRole('button', { name: /1\. februar 2025/ }));

      expect(screen.getByText('Utviklingsperiode')).toBeVisible();
      expect(screen.getByText('Oppstartsperiode')).toBeVisible();
      expect(screen.getByText(/Er det dokumentert at virksomheten er registrert/)).toBeVisible();
    }
  );

  it('bruker det gamle skjemaet og sender V0-periodelister når flagget er av, også for en lagret V1', async () => {
    render(
      <EtableringAvEgenVirksomhet
        grunnlag={{
          ...tomtGrunnlag,
          nyeVurderinger: [
            {
              ...oppfyltV1Vurdering,
              utviklingsPeriode: [],
              oppstartsPeriode: [{ fom: '2025-02-01', tom: '2025-02-10' }],
            },
          ],
        }}
        readOnly={false}
        behandlingVersjon={0}
        innsendingVersjon="V0"
      />
    );

    expect(screen.getByRole('heading', { name: 'Etableringsplan' })).toBeVisible();
    expect(screen.queryByRole('radiogroup', { name: /Jobber bruker aktivt/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(løsAvklaringsbehov).toHaveBeenCalledOnce();
    const [løsning] = løsAvklaringsbehov.mock.calls[0][0].behov.løsningerForPerioder;
    expect(løsning).toMatchObject({
      versjon: 'V0',
      fom: '2025-02-01',
      oppstartsPerioder: [{ fom: '2025-02-01', tom: '2025-02-10' }],
      utviklingsPerioder: [],
    });
    expect(løsning).not.toHaveProperty('fase');
    expect(løsning).not.toHaveProperty('jobberBrukerAktivMedVirksomheten');
  });

  it('viser backendens avslag for vedtatte vurderinger selv om de gamle grunnvilkårene er oppfylt', () => {
    render(
      <EtableringAvEgenVirksomhet
        grunnlag={{ ...tomtGrunnlag, sisteVedtatteVurderinger: [avslagFraBackend] }}
        readOnly={true}
        behandlingVersjon={0}
      />
    );

    expect(screen.getByText('Ikke oppfylt')).toBeVisible();
    expect(screen.queryByText('Oppfylt')).not.toBeInTheDocument();
  });

  it('viser lagret V0 med etableringsperioder og status fra backend i skrivebeskyttet visning', async () => {
    render(
      <EtableringAvEgenVirksomhet
        grunnlag={{ ...tomtGrunnlag, nyeVurderinger: [{ ...oppfyltVurderingMedPerioder, oppfylt: false }] }}
        readOnly={true}
        behandlingVersjon={0}
      />
    );

    expect(screen.getByText('Ikke oppfylt')).toBeVisible();
    expect(screen.queryByText('Oppfylt')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /1\. januar 2025/ }));
    expect(screen.getByText('Utviklingsperiode')).toBeVisible();
    expect(screen.queryByText('Jobber bruker aktivt med å etablere virksomheten?')).not.toBeInTheDocument();
  });

  it('gjenbruker lagrede V0-svar ved redigering og krever bare de nye V1-svarene', async () => {
    setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'AVKLAR_OPPFØLGING' });
    render(
      <EtableringAvEgenVirksomhet
        grunnlag={{
          ...tomtGrunnlag,
          nyeVurderinger: [{ ...oppfyltVurderingMedPerioder, fase: 'OPPSTART' }],
        }}
        readOnly={false}
        behandlingVersjon={0}
      />
    );

    await user.click(screen.getByRole('button', { name: /1\. januar 2025/ }));
    expect(screen.getByText('Oppstartsperiode')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Endre' }));

    await user.click(screen.getByRole('button', { name: 'Bekreft' }));
    expect(løsAvklaringsbehov).not.toHaveBeenCalled();

    const aktivitet = screen.getByRole('radiogroup', { name: /Jobber bruker aktivt.*mangler svar/ });
    for (const spørsmål of [
      'Foreligger det en næringsfaglig vurdering?',
      'Er virksomheten ny?',
      'Antas det at etablering av virksomheten vil føre til at bruker blir selvforsørget?',
    ]) {
      expect(
        within(screen.getByRole('radiogroup', { name: `Skrivebeskyttet ${spørsmål}` })).getByRole('radio', {
          name: 'Ja',
        })
      ).toBeChecked();
    }
    expect(screen.getByRole('radio', { name: 'Ja, bruker eier minst 50% av virksomheten' })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Oppstartsfase/ })).toBeChecked();
    expect(
      screen.getByRole('radiogroup', { name: /Er det dokumentert at virksomheten er registrert.*mangler svar/ })
    ).toBeVisible();

    await user.click(within(aktivitet).getByRole('radio', { name: 'Ja' }));
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));
    expect(løsAvklaringsbehov).not.toHaveBeenCalled();

    await user.click(
      within(screen.getByRole('radiogroup', { name: /Er det dokumentert at virksomheten er registrert/ })).getByRole(
        'radio',
        { name: 'Ja' }
      )
    );
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(løsAvklaringsbehov).toHaveBeenCalledOnce();
    const [løsning] = løsAvklaringsbehov.mock.calls[0][0].behov.løsningerForPerioder;
    expect(løsning).toMatchObject({
      versjon: 'V1',
      fom: '2025-01-01',
      begrunnelse: oppfyltVurderingMedPerioder.begrunnelse,
      fase: 'OPPSTART',
      foreliggerFagligVurdering: true,
      virksomhetErNy: true,
      brukerEierVirksomheten: 'EIER_MINST_50_PROSENT',
      kanFøreTilSelvforsørget: true,
      jobberBrukerAktivMedVirksomheten: true,
      erRegistrertINødvendigeOffentligeRegister: true,
    });
    expect(løsning).not.toHaveProperty('utviklingsPerioder');
    expect(løsning).not.toHaveProperty('oppstartsPerioder');
  });

  it('viser backendens avslag etter at et eksisterende utkast avbrytes', async () => {
    setMockFlytResponse({ ...defaultFlytResponse, aktivtSteg: 'AVKLAR_OPPFØLGING' });
    const slettMellomlagring = vi.spyOn(clientApi, 'clientSlettMellomlagring').mockResolvedValue({
      type: 'SUCCESS',
      data: undefined,
    });
    const grunnlag = { ...tomtGrunnlag, nyeVurderinger: [avslagFraBackend] };
    const defaults = getDefaultValuesFromGrunnlag(grunnlag);

    render(
      <EtableringAvEgenVirksomhet
        grunnlag={grunnlag}
        readOnly={false}
        behandlingVersjon={0}
        initialMellomlagretVurdering={{
          avklaringsbehovkode: '5058',
          behandlingId: { id: 1 },
          data: JSON.stringify({
            ...defaults,
            vurderinger: defaults.vurderinger.map((vurdering) => ({
              ...vurdering,
              fase: 'UTVIKLING',
              jobberBrukerAktivMedVirksomheten: JaEllerNei.Ja,
            })),
          }),
          vurdertAv: 'Saksbehandler',
          vurdertDato: '2025-02-01T12:00:00',
        }}
      />
    );

    expect(screen.getByText('Oppfylt')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Avbryt' }));

    expect(await screen.findByText('Ikke oppfylt')).toBeVisible();
    expect(screen.queryByText('Oppfylt')).not.toBeInTheDocument();
    expect(slettMellomlagring).toHaveBeenCalledOnce();
    slettMellomlagring.mockRestore();
  });

  it('sender bare V1 selv om det mellomlagrede utkastet inneholder gamle felter', async () => {
    const defaults = getDefaultValuesFromGrunnlag({ ...tomtGrunnlag, nyeVurderinger: [oppfyltV1Vurdering] });
    render(
      <EtableringAvEgenVirksomhet
        grunnlag={tomtGrunnlag}
        readOnly={false}
        behandlingVersjon={0}
        initialMellomlagretVurdering={{
          avklaringsbehovkode: '5058',
          behandlingId: { id: 1 },
          data: JSON.stringify({
            ...defaults,
            vurderinger: [
              {
                ...defaults.vurderinger[0],
                versjon: 'V0',
                utviklingsperioder: [{ fom: '01.02.2025', tom: '02.02.2025' }],
                oppstartsperioder: [{ fom: '03.02.2025', tom: '04.02.2025' }],
              },
            ],
          }),
          vurdertAv: 'Saksbehandler',
          vurdertDato: '2025-02-01T12:00:00',
        }}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(løsAvklaringsbehov).toHaveBeenCalledOnce();
    const [løsning] = løsAvklaringsbehov.mock.calls[0][0].behov.løsningerForPerioder;
    expect(løsning).toMatchObject({ versjon: 'V1', fase: 'OPPSTART' });
    expect(løsning).not.toHaveProperty('utviklingsPerioder');
    expect(løsning).not.toHaveProperty('oppstartsPerioder');
  });

  it('sender ikke den lagrede oppstartsfasen når bruker ikke lenger jobber aktivt', async () => {
    render(
      <EtableringAvEgenVirksomhet
        grunnlag={{ ...tomtGrunnlag, nyeVurderinger: [{ ...oppfyltVurderingMedPerioder, fase: 'OPPSTART' }] }}
        readOnly={false}
        behandlingVersjon={0}
      />
    );

    const aktivitet = screen.getByRole('radiogroup', { name: /Jobber bruker aktivt med å etablere virksomheten/ });
    await user.click(within(aktivitet).getByRole('radio', { name: 'Nei' }));
    expect(
      screen.queryByRole('radiogroup', { name: /Er det dokumentert at virksomheten er registrert/ })
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    expect(løsAvklaringsbehov).toHaveBeenCalledOnce();
    const [løsning] = løsAvklaringsbehov.mock.calls[0][0].behov.løsningerForPerioder;
    expect(løsning).toMatchObject({ versjon: 'V1', fase: null, jobberBrukerAktivMedVirksomheten: false });
  });
});
