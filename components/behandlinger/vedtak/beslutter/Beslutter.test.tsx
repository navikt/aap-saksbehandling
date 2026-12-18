import { afterEach, describe, expect, it, vi } from 'vitest';
import { customRenderMedRoller, render, screen, waitFor, within } from 'lib/test/CustomRender';
import { userEvent } from '@testing-library/user-event';
import { FatteVedtakGrunnlag, MellomlagretVurdering, Roller } from 'lib/types/types';
import { mapBehovskodeTilBehovstype } from 'lib/utils/form';
import { Beslutter } from 'components/behandlinger/vedtak/beslutter/Beslutter';
import * as løsAvklaringsbehovHook from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import * as mellomlagringHook from 'hooks/saksbehandling/MellomlagringHook';
import { BeslutterMedDataFetching } from 'components/behandlinger/vedtak/beslutter/BeslutterMedDataFetching';
import * as saksbehandlingService from 'lib/services/saksbehandlingservice/saksbehandlingService';

vi.mock('server-only', () => ({}));

const user = userEvent.setup();

const tittel1 = mapBehovskodeTilBehovstype('5003');
const tittel2 = mapBehovskodeTilBehovstype('5006');
const tittel3 = mapBehovskodeTilBehovstype('5001');

const lagGrunnlag = (overstyringer: Partial<FatteVedtakGrunnlag> = {}): FatteVedtakGrunnlag => ({
  harGjortVilkårsvurderingerPåBehandling: false,
  harTilgangTilÅSaksbehandle: true,
  historikk: [],
  vurderinger: [{ definisjon: '5003' }, { definisjon: '5006' }, { definisjon: '5001' }],
  vurderteAvklaringsbehov: ['5003', '5006', '5001'],
  ...overstyringer,
});

const mellomlagring = {
  avklaringsbehovkode: '5099',
  behandlingId: { id: 1 },
  data: JSON.stringify({ totrinnsvurderinger: [{ definisjon: '5003', godkjent: 'nei', begrunnelse: 'Fra utkast' }] }),
  vurdertAv: 'Z999999',
  vurdertDato: '2026-01-02T10:15:00',
} as unknown as MellomlagretVurdering;

function mockHooks({ mellomlagretVurdering }: { mellomlagretVurdering?: MellomlagretVurdering } = {}) {
  const løsAvklaringsbehov = vi.fn();
  const nullstillMellomlagretVurdering = vi.fn();
  const slettMellomlagring = vi.fn((callback?: () => void) => callback?.());

  vi.spyOn(løsAvklaringsbehovHook, 'useLøsAvklaringsbehov').mockReturnValue({
    løsAvklaringsbehov,
    løsAvklaringsbehovIsLoading: false,
    løsAvklaringsbehovStatus: undefined,
    løsAvklaringsbehovError: undefined,
  } as unknown as ReturnType<typeof løsAvklaringsbehovHook.useLøsAvklaringsbehov>);
  vi.spyOn(mellomlagringHook, 'useMellomlagring').mockReturnValue({
    mellomlagretVurdering,
    nullstillMellomlagretVurdering,
    slettMellomlagring,
  });

  return { løsAvklaringsbehov, nullstillMellomlagretVurdering, slettMellomlagring };
}

const renderBeslutter = (props: Partial<React.ComponentProps<typeof Beslutter>> = {}) =>
  render(<Beslutter grunnlag={lagGrunnlag()} readOnly={false} behandlingsversjon={7} {...props} />);

const kort = (tittel: string) => within(screen.getByRole('region', { name: tittel }));
const velg = (tittel: string, valg: 'Ja' | 'Nei') => user.click(kort(tittel).getByRole('radio', { name: valg }));
const sendInn = () => user.click(screen.getByRole('button', { name: /^(Beslutt vedtak|Returner)$/ }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Beslutter', () => {
  describe('visning', () => {
    it('viser ett kort per vurdering', () => {
      mockHooks();
      renderBeslutter();

      expect(screen.getAllByRole('region')).toHaveLength(3);
      expect(screen.getByRole('region', { name: tittel1 })).toBeVisible();
      expect(screen.getByRole('region', { name: tittel2 })).toBeVisible();
      expect(screen.getByRole('region', { name: tittel3 })).toBeVisible();
    });

    it('viser kort uten skjema og beslutterstatus for behov som ikke krever beslutning', () => {
      mockHooks();
      renderBeslutter({
        grunnlag: lagGrunnlag({
          vurderteAvklaringsbehov: ['5003', '5002', '5006', '5001'],
        }),
      });

      expect(screen.getAllByRole('region')).toHaveLength(4);
      const kortUtenBeslutning = kort(mapBehovskodeTilBehovstype('5002'));
      expect(
        kortUtenBeslutning.getByText('Ingen oppsummering tilgjengelig for dette avklaringsbehovet.')
      ).toBeVisible();
      expect(kortUtenBeslutning.queryByRole('radiogroup')).not.toBeInTheDocument();
      expect(kortUtenBeslutning.queryByText(/av beslutter/)).not.toBeInTheDocument();
      expect(kort(tittel1).getByText('Mangler vurdering av beslutter')).toBeVisible();
    });

    it('viser kort med skjema for vurderinger som ikke finnes i vurderteAvklaringsbehov', () => {
      mockHooks();
      renderBeslutter({ grunnlag: lagGrunnlag({ vurderteAvklaringsbehov: [] }) });

      expect(screen.getAllByRole('region')).toHaveLength(3);
      expect(kort(tittel1).getByRole('radiogroup')).toBeVisible();
      expect(kort(tittel1).getByText('Ingen oppsummering tilgjengelig for dette avklaringsbehovet.')).toBeVisible();
    });

    it('viser oppsummering med perioder både med og uten krav om beslutning', async () => {
      mockHooks();
      renderBeslutter({
        grunnlag: lagGrunnlag({
          vurderinger: [{ definisjon: '5003' }],
          vurderteAvklaringsbehov: ['5003', '5006'],
        }),
        vilkårsoppsummering: {
          avklaringsbehov: [
            {
              avklaringsbehovKode: '5006',
              vurderinger: [
                {
                  vurdertIDenneBehandlingen: false,
                  status: 'OPPFYLT',
                  tidligereVurderinger: [],
                  innhold: { type: 'TekstInnhold', begrunnelse: 'Trenger bistand.' },
                },
              ],
            },
            {
              avklaringsbehovKode: '5003',
              vurderinger: [
                {
                  fom: '2025-01-01',
                  tom: '2025-06-30',
                  vurdertIDenneBehandlingen: false,
                  status: 'OPPFYLT',
                  tidligereVurderinger: [],
                  innhold: { type: 'TekstInnhold', begrunnelse: 'Første sykdomsvurdering.' },
                },
                {
                  fom: '2025-07-01',
                  tom: '2025-12-31',
                  vurdertIDenneBehandlingen: true,
                  status: 'IKKE_OPPFYLT',
                  tidligereVurderinger: [],
                  innhold: { type: 'TekstInnhold', begrunnelse: 'Andre sykdomsvurdering.' },
                },
              ],
            },
          ],
        },
      });

      const sykdom = kort(tittel1);
      expect(sykdom.getByRole('radiogroup')).toBeVisible();
      expect(sykdom.queryByText('Trenger bistand.')).not.toBeInTheDocument();
      const perioder = sykdom.getAllByRole('button', { expanded: false });
      expect(perioder).toHaveLength(2);
      for (const periode of perioder) {
        await user.click(periode);
      }
      expect(sykdom.getByText('Første sykdomsvurdering.')).toBeVisible();
      expect(sykdom.getByText('Andre sykdomsvurdering.')).toBeVisible();

      const bistand = within(screen.getByRole('region', { name: `${tittel2}, kort 2` }));
      expect(bistand.queryByRole('radiogroup')).not.toBeInTheDocument();
      expect(bistand.queryByText(/av beslutter/)).not.toBeInTheDocument();
      await user.click(bistand.getByRole('button', { expanded: false }));
      expect(bistand.getByText('Trenger bistand.')).toBeVisible();
    });

    it('viser info til beslutter som har jobbet på behandlingen', () => {
      mockHooks();
      customRenderMedRoller(
        <Beslutter
          grunnlag={lagGrunnlag({ harGjortVilkårsvurderingerPåBehandling: true })}
          readOnly={false}
          behandlingsversjon={7}
        />,
        [Roller.BESLUTTER]
      );

      expect(
        screen.getByText('Du har jobbet på denne behandlingen tidligere og kan ikke være beslutter.')
      ).toBeVisible();
    });

    describe('BeslutterMedDataFetching', () => {
      it.each(['grunnlag', 'vilkårsoppsummering'])('viser hentefeil for %s uten å åpne skjemaet', async (feilkilde) => {
        const feil = { type: 'ERROR', status: 500, apiException: { message: 'Kunne ikke hente data.' } } as const;
        vi.spyOn(saksbehandlingService, 'hentFatteVedtakGrunnlang').mockResolvedValue(
          feilkilde === 'grunnlag' ? feil : { type: 'SUCCESS', data: lagGrunnlag() }
        );
        vi.spyOn(saksbehandlingService, 'hentVilkårsoppsummering').mockResolvedValue(
          feilkilde === 'vilkårsoppsummering' ? feil : { type: 'SUCCESS', data: { avklaringsbehov: [] } }
        );
        const hentMellomlagring = vi.spyOn(saksbehandlingService, 'hentMellomlagring');

        render(
          await BeslutterMedDataFetching({
            behandlingsreferanse: '456',
            behandlingsversjon: 7,
            readOnly: false,
            visVentekort: false,
          })
        );

        expect(screen.getByText('Kunne ikke hente data.')).toBeVisible();
        expect(screen.queryByRole('button', { name: 'Beslutt vedtak' })).not.toBeInTheDocument();
        expect(hentMellomlagring).not.toHaveBeenCalled();
      });
    });

    it.each([
      ['bruker ikke er beslutter', { harGjortVilkårsvurderingerPåBehandling: true }, false],
      ['bruker ikke har jobbet på behandlingen', { harGjortVilkårsvurderingerPåBehandling: false }, true],
    ])('skjuler info når %s', (_, grunnlagOverstyring, erBeslutter) => {
      mockHooks();
      customRenderMedRoller(
        <Beslutter grunnlag={lagGrunnlag(grunnlagOverstyring)} readOnly={false} behandlingsversjon={7} />,
        erBeslutter ? [Roller.BESLUTTER] : []
      );

      expect(screen.queryByText(/kan ikke være beslutter/)).not.toBeInTheDocument();
    });
  });

  describe('send inn-knapp', () => {
    it('heter Beslutt vedtak når ingen vurderinger er underkjent', async () => {
      mockHooks();
      renderBeslutter();
      expect(screen.getByRole('button', { name: 'Beslutt vedtak' })).toBeVisible();

      await velg(tittel1, 'Ja');

      expect(screen.getByRole('button', { name: 'Beslutt vedtak' })).toBeVisible();
      expect(screen.queryByRole('button', { name: 'Returner' })).not.toBeInTheDocument();
    });

    it('heter Returner når minst én vurdering er underkjent', async () => {
      mockHooks();
      renderBeslutter();

      await velg(tittel1, 'Ja');
      await velg(tittel2, 'Nei');

      expect(screen.getByRole('button', { name: 'Returner' })).toBeVisible();
      expect(screen.queryByRole('button', { name: 'Beslutt vedtak' })).not.toBeInTheDocument();

      await velg(tittel2, 'Ja');

      expect(screen.getByRole('button', { name: 'Beslutt vedtak' })).toBeVisible();
    });
  });

  describe('initialverdier', () => {
    it('forhåndsutfyller vurderinger fra grunnlaget', () => {
      mockHooks();
      renderBeslutter({
        grunnlag: lagGrunnlag({
          vurderinger: [
            { definisjon: '5003', godkjent: true },
            {
              definisjon: '5006',
              godkjent: false,
              begrunnelse: 'Mangler vurdering',
              grunner: [{ årsak: 'MANGELFULL_BEGRUNNELSE' }],
            },
            { definisjon: '5001' },
          ],
        }),
      });

      expect(kort(tittel1).getByRole('radio', { name: 'Ja' })).toBeChecked();
      expect(kort(tittel2).getByRole('radio', { name: 'Nei' })).toBeChecked();
      expect(kort(tittel2).getByRole('textbox', { name: 'Begrunnelse for retur' })).toHaveValue('Mangler vurdering');
      expect(kort(tittel2).getByRole('checkbox', { name: 'Mangler i vilkårsvurderingen' })).toBeChecked();
      expect(kort(tittel3).getByRole('radio', { name: 'Ja' })).not.toBeChecked();
      expect(kort(tittel3).getByRole('radio', { name: 'Nei' })).not.toBeChecked();
    });

    it('bruker mellomlagrede verdier der de finnes, og grunnlaget ellers', () => {
      mockHooks({ mellomlagretVurdering: mellomlagring });
      renderBeslutter({
        grunnlag: lagGrunnlag({
          vurderinger: [
            { definisjon: '5003', godkjent: true },
            { definisjon: '5006', godkjent: true },
            { definisjon: '5001' },
          ],
        }),
        initialMellomlagretVurdering: mellomlagring,
      });

      expect(kort(tittel1).getByRole('radio', { name: 'Nei' })).toBeChecked();
      expect(kort(tittel1).getByRole('textbox', { name: 'Begrunnelse for retur' })).toHaveValue('Fra utkast');
      expect(kort(tittel2).getByRole('radio', { name: 'Ja' })).toBeChecked();
    });

    it('merker vurderinger som endret etter retur ut fra grunnlaget, ikke utkastet', () => {
      mockHooks();
      renderBeslutter({
        grunnlag: lagGrunnlag({
          vurderinger: [
            { definisjon: '5003', endretSidenSist: true },
            { definisjon: '5006', endretSidenSist: false },
            { definisjon: '5001' },
          ],
        }),
        initialMellomlagretVurdering: {
          ...mellomlagring,
          data: JSON.stringify({
            totrinnsvurderinger: [
              { definisjon: '5003', endretSidenSist: false },
              { definisjon: '5006', endretSidenSist: true },
            ],
          }),
        },
      });

      expect(kort(tittel1).getByText('Endret etter retur')).toBeVisible();
      expect(kort(tittel2).queryByText('Endret etter retur')).not.toBeInTheDocument();
      expect(kort(tittel3).queryByText('Endret etter retur')).not.toBeInTheDocument();
    });
  });

  describe('mellomlagring', () => {
    it('viser ikke utkast-info uten mellomlagring', () => {
      mockHooks();
      renderBeslutter();

      expect(screen.queryByText(/Utkast lagret/)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Slett utkast' })).not.toBeInTheDocument();
    });

    it('viser hvem som lagret utkastet', () => {
      mockHooks({ mellomlagretVurdering: mellomlagring });
      renderBeslutter({ initialMellomlagretVurdering: mellomlagring });

      expect(screen.getByText(/Utkast lagret .*\(Z999999\)/)).toBeVisible();
    });

    it('sletter utkast og tilbakestiller skjemaet til grunnlaget', async () => {
      const { slettMellomlagring } = mockHooks({ mellomlagretVurdering: mellomlagring });
      renderBeslutter({ initialMellomlagretVurdering: mellomlagring });
      expect(kort(tittel1).getByRole('radio', { name: 'Nei' })).toBeChecked();

      await user.click(screen.getByRole('button', { name: 'Slett utkast' }));

      expect(slettMellomlagring).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(kort(tittel1).getByRole('radio', { name: 'Nei' })).not.toBeChecked());
      expect(kort(tittel1).getByRole('radio', { name: 'Ja' })).not.toBeChecked();
    });
  });

  describe('validering', () => {
    it('krever minst én vurdering', async () => {
      const { løsAvklaringsbehov } = mockHooks();
      renderBeslutter();

      await sendInn();

      expect(await screen.findByText('Du må gjøre minst én vurdering.')).toBeVisible();
      expect(løsAvklaringsbehov).not.toHaveBeenCalled();
    });

    it('krever stilling til resten etter en godkjent vurdering', async () => {
      const { løsAvklaringsbehov } = mockHooks();
      renderBeslutter();

      await velg(tittel1, 'Ja');
      await sendInn();

      expect(
        await kort(tittel2).findByText(`Du må ta stilling til ${tittel2} hvis du ikke underkjenner.`)
      ).toBeVisible();
      expect(kort(tittel3).getByText(`Du må ta stilling til ${tittel3} hvis du ikke underkjenner.`)).toBeVisible();
      expect(kort(tittel1).queryByText(/Du må ta stilling til/)).not.toBeInTheDocument();
      expect(løsAvklaringsbehov).not.toHaveBeenCalled();
    });

    it('trenger ikke vurdere resten etter en underkjenning', async () => {
      const { løsAvklaringsbehov } = mockHooks();
      renderBeslutter();

      await velg(tittel1, 'Ja');
      await velg(tittel2, 'Nei');
      await user.type(kort(tittel2).getByRole('textbox', { name: 'Begrunnelse for retur' }), 'Mangler');
      await user.click(kort(tittel2).getByRole('checkbox', { name: 'Annen returårsak' }));
      await sendInn();

      await waitFor(() => expect(løsAvklaringsbehov).toHaveBeenCalledTimes(1));
      expect(screen.queryByText(/Du må ta stilling til/)).not.toBeInTheDocument();
    });

    it('stopper innsending når underkjent vurdering mangler begrunnelse og årsak', async () => {
      const { løsAvklaringsbehov } = mockHooks();
      renderBeslutter();

      await velg(tittel1, 'Nei');
      await sendInn();

      expect(await kort(tittel1).findByText('Du må gi en begrunnelse')).toBeVisible();
      expect(kort(tittel1).getByText('Du må oppgi en årsak')).toBeVisible();
      expect(løsAvklaringsbehov).not.toHaveBeenCalled();
    });
  });

  describe('innsending', () => {
    it('kobler skjema og status til riktig behov selv om oppsummeringslisten har en annen rekkefølge', async () => {
      const { løsAvklaringsbehov } = mockHooks();
      renderBeslutter({
        grunnlag: lagGrunnlag({
          vurderteAvklaringsbehov: ['5002', '5001', '5006', '5003'],
        }),
      });

      expect(screen.getAllByTestId('vilkår-heading').map((heading) => heading.textContent)).toEqual([
        tittel1,
        tittel2,
        tittel3,
        mapBehovskodeTilBehovstype('5002'),
      ]);

      await velg(tittel1, 'Ja');
      await velg(tittel2, 'Nei');
      await user.type(kort(tittel2).getByRole('textbox', { name: 'Begrunnelse for retur' }), 'Mangler');
      await user.click(kort(tittel2).getByRole('checkbox', { name: 'Annen returårsak' }));

      expect(kort(tittel1).getByText('Godkjent av beslutter')).toBeVisible();
      expect(kort(tittel2).getByText('Ikke godkjent av beslutter')).toBeVisible();
      expect(kort(tittel3).getByText('Mangler vurdering av beslutter')).toBeVisible();

      await sendInn();

      await waitFor(() => expect(løsAvklaringsbehov).toHaveBeenCalledTimes(1));
      expect(løsAvklaringsbehov.mock.calls[0][0].behov.vurderinger).toEqual([
        { definisjon: '5003', godkjent: true },
        { definisjon: '5006', godkjent: false, begrunnelse: 'Mangler', grunner: [{ årsak: 'ANNET' }] },
      ]);
    });

    it('sender godkjente vurderinger uten grunner og begrunnelse', async () => {
      const { løsAvklaringsbehov, nullstillMellomlagretVurdering } = mockHooks();
      renderBeslutter();

      await velg(tittel1, 'Ja');
      await velg(tittel2, 'Ja');
      await velg(tittel3, 'Ja');
      await sendInn();

      await waitFor(() => expect(løsAvklaringsbehov).toHaveBeenCalledTimes(1));
      expect(løsAvklaringsbehov).toHaveBeenCalledWith(
        {
          behandlingVersjon: 7,
          referanse: '456',
          behov: {
            behovstype: '5099',
            vurderinger: [
              { definisjon: '5003', godkjent: true },
              { definisjon: '5006', godkjent: true },
              { definisjon: '5001', godkjent: true },
            ],
          },
        },
        nullstillMellomlagretVurdering
      );
    });

    it('sender underkjent vurdering med grunner og begrunnelse, og utelater ubesvarte', async () => {
      const { løsAvklaringsbehov } = mockHooks();
      renderBeslutter();

      await velg(tittel1, 'Ja');
      await velg(tittel2, 'Nei');
      await user.type(kort(tittel2).getByRole('textbox', { name: 'Begrunnelse for retur' }), 'Feil resultat');
      await user.click(kort(tittel2).getByRole('checkbox', { name: 'Feil resultat i vedtaket' }));
      await user.click(kort(tittel2).getByRole('checkbox', { name: 'Annen returårsak' }));
      await sendInn();

      await waitFor(() => expect(løsAvklaringsbehov).toHaveBeenCalledTimes(1));
      expect(løsAvklaringsbehov.mock.calls[0][0].behov.vurderinger).toEqual([
        { definisjon: '5003', godkjent: true },
        {
          definisjon: '5006',
          godkjent: false,
          begrunnelse: 'Feil resultat',
          grunner: [{ årsak: 'FEIL_LOVANVENDELSE' }, { årsak: 'ANNET' }],
        },
      ]);
    });

    it('sender inn fra Bekreft og returner uten å vurdere resten', async () => {
      const { løsAvklaringsbehov } = mockHooks();
      renderBeslutter();

      await velg(tittel1, 'Nei');
      await user.type(kort(tittel1).getByRole('textbox', { name: 'Begrunnelse for retur' }), 'Mangler');
      await user.click(kort(tittel1).getByRole('checkbox', { name: 'Annen returårsak' }));
      await user.click(kort(tittel1).getByRole('button', { name: 'Bekreft og returner' }));

      await waitFor(() => expect(løsAvklaringsbehov).toHaveBeenCalledTimes(1));
      expect(løsAvklaringsbehov.mock.calls[0][0].behov.vurderinger).toEqual([
        { definisjon: '5003', godkjent: false, begrunnelse: 'Mangler', grunner: [{ årsak: 'ANNET' }] },
      ]);
    });
  });
});
