import { afterEach, describe, expect, it, vi } from 'vitest';
import { customRenderMedRoller, render, screen, waitFor, within } from 'lib/test/CustomRender';
import { userEvent } from '@testing-library/user-event';
import { FatteVedtakGrunnlag, MellomlagretVurdering, Roller } from 'lib/types/types';
import { mapBehovskodeTilBehovstype } from 'lib/utils/form';
import { Beslutter } from 'components/behandlinger/vedtak/beslutter/Beslutter';
import * as løsAvklaringsbehovHook from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import * as mellomlagringHook from 'hooks/saksbehandling/MellomlagringHook';

const user = userEvent.setup();

const tittel1 = mapBehovskodeTilBehovstype('5003');
const tittel2 = mapBehovskodeTilBehovstype('5006');
const tittel3 = mapBehovskodeTilBehovstype('5001');

const lagGrunnlag = (overstyringer: Partial<FatteVedtakGrunnlag> = {}): FatteVedtakGrunnlag => ({
  harGjortVilkårsvurderingerPåBehandling: false,
  harTilgangTilÅSaksbehandle: true,
  historikk: [],
  vurderinger: [{ definisjon: '5003' }, { definisjon: '5006' }, { definisjon: '5001' }],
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
  render(
    <Beslutter
      grunnlag={lagGrunnlag()}
      readOnly={false}
      behandlingsversjon={7}
      oppsummeringer={{ '5003': <p>Oppsummering sykdom</p>, '5006': <p>Oppsummering bistand</p> }}
      {...props}
    />
  );

const kort = (tittel: string) => within(screen.getByRole('region', { name: tittel }));
const velg = (tittel: string, valg: 'Ja' | 'Nei') => user.click(kort(tittel).getByRole('radio', { name: valg }));
const sendInn = () => user.click(screen.getByRole('button', { name: /^(Beslutt vedtak|Returner)$/ }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Beslutter', () => {
  describe('visning', () => {
    it('viser ett kort per vurdering med oppsummering', () => {
      mockHooks();
      renderBeslutter();

      expect(screen.getAllByRole('region')).toHaveLength(3);
      expect(kort(tittel1).getByText('Oppsummering sykdom')).toBeVisible();
      expect(kort(tittel2).getByText('Oppsummering bistand')).toBeVisible();
      expect(kort(tittel3).queryByText(/Oppsummering/)).not.toBeInTheDocument();
    });

    it('viser info til beslutter som har jobbet på behandlingen', () => {
      mockHooks();
      customRenderMedRoller(
        <Beslutter
          grunnlag={lagGrunnlag({ harGjortVilkårsvurderingerPåBehandling: true })}
          readOnly={false}
          behandlingsversjon={7}
          oppsummeringer={{}}
        />,
        [Roller.BESLUTTER]
      );

      expect(
        screen.getByText('Du har jobbet på denne behandlingen tidligere og kan ikke være beslutter.')
      ).toBeVisible();
    });

    it.each([
      ['bruker ikke er beslutter', { harGjortVilkårsvurderingerPåBehandling: true }, false],
      ['bruker ikke har jobbet på behandlingen', { harGjortVilkårsvurderingerPåBehandling: false }, true],
    ])('skjuler info når %s', (_, grunnlagOverstyring, erBeslutter) => {
      mockHooks();
      customRenderMedRoller(
        <Beslutter
          grunnlag={lagGrunnlag(grunnlagOverstyring)}
          readOnly={false}
          behandlingsversjon={7}
          oppsummeringer={{}}
        />,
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
