import { describe, expect, it, vi } from 'vitest';
import { FormProvider, useForm } from 'react-hook-form';
import { render, screen, waitFor, within } from 'lib/test/CustomRender';
import { userEvent } from '@testing-library/user-event';
import { JaEllerNei } from 'lib/utils/form';
import { BeslutterForm } from 'components/behandlinger/vedtak/beslutter/beslutterform/BeslutterForm';
import { BeslutterFormFields } from 'components/behandlinger/vedtak/beslutter/Beslutter';

const user = userEvent.setup();

interface WrapperProps {
  sendInnBeslutning?: () => void;
  antallVurderinger?: number;
  godkjent?: JaEllerNei;
  readOnly?: boolean;
}

const Wrapper = ({ sendInnBeslutning = vi.fn(), antallVurderinger = 1, godkjent, readOnly = false }: WrapperProps) => {
  const form = useForm<BeslutterFormFields>({
    defaultValues: {
      totrinnsvurderinger: Array.from({ length: antallVurderinger }, () => ({
        definisjon: '5003' as const,
        godkjent,
        begrunnelse: '',
      })),
    },
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(() => {})}>
        {form.getValues('totrinnsvurderinger').map((_, index) => (
          <section key={index} aria-label={`vurdering-${index}`}>
            <BeslutterForm
              index={index}
              sendInnBeslutning={sendInnBeslutning}
              sendInnBeslutningIsLoading={false}
              readOnly={readOnly}
            />
          </section>
        ))}
        <button type={'submit'}>Valider</button>
      </form>
    </FormProvider>
  );
};

describe('BeslutterForm', () => {
  it('viser kun godkjent-valget før det er tatt stilling', () => {
    render(<Wrapper />);

    expect(screen.getByRole('radiogroup', { name: 'Godkjenner du vilkårsvurderingen?' })).toBeVisible();
    expect(screen.queryByRole('textbox', { name: 'Begrunnelse for retur' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Returårsak' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bekreft og returner' })).not.toBeInTheDocument();
  });

  it('viser begrunnelse, returårsaker og returknapp når vurderingen underkjennes', async () => {
    render(<Wrapper />);

    await user.click(screen.getByRole('radio', { name: 'Nei' }));

    expect(screen.getByRole('textbox', { name: 'Begrunnelse for retur' })).toBeVisible();
    const returårsaker = screen.getByRole('group', { name: 'Returårsak' });
    expect(returårsaker).toBeVisible();
    expect(screen.getByRole('checkbox', { name: 'Mangler i utredning før vilkårsvurderingen' })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: 'Mangler i vilkårsvurderingen' })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: 'Feil resultat i vedtaket' })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: 'Annen returårsak' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Bekreft og returner' })).toBeVisible();
  });

  it('skjuler returfeltene når vurderingen godkjennes', async () => {
    render(<Wrapper godkjent={JaEllerNei.Nei} />);
    expect(screen.getByRole('textbox', { name: 'Begrunnelse for retur' })).toBeVisible();

    await user.click(screen.getByRole('radio', { name: 'Ja' }));

    expect(screen.queryByRole('textbox', { name: 'Begrunnelse for retur' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bekreft og returner' })).not.toBeInTheDocument();
  });

  it('påvirker bare vurderingen med riktig index', async () => {
    render(<Wrapper antallVurderinger={2} />);

    const andre = within(screen.getByRole('region', { name: 'vurdering-1' }));
    await user.click(andre.getByRole('radio', { name: 'Nei' }));

    expect(andre.getByRole('textbox', { name: 'Begrunnelse for retur' })).toBeVisible();
    const første = within(screen.getByRole('region', { name: 'vurdering-0' }));
    expect(første.queryByRole('textbox', { name: 'Begrunnelse for retur' })).not.toBeInTheDocument();
  });

  it('kaller sendInnBeslutning når man trykker på Bekreft og returner', async () => {
    const sendInnBeslutning = vi.fn();
    render(<Wrapper sendInnBeslutning={sendInnBeslutning} godkjent={JaEllerNei.Nei} />);

    await user.click(screen.getByRole('button', { name: 'Bekreft og returner' }));

    expect(sendInnBeslutning).toHaveBeenCalledTimes(1);
  });

  describe('validering', () => {
    it('krever begrunnelse og returårsak ved underkjenning', async () => {
      render(<Wrapper godkjent={JaEllerNei.Nei} />);

      await user.click(screen.getByRole('button', { name: 'Valider' }));

      expect(await screen.findByText('Du må gi en begrunnelse')).toBeVisible();
      expect(await screen.findByText('Du må oppgi en årsak')).toBeVisible();
    });

    it('avviser begrunnelse som kun består av mellomrom', async () => {
      render(<Wrapper godkjent={JaEllerNei.Nei} />);

      await user.type(screen.getByRole('textbox', { name: 'Begrunnelse for retur' }), '   ');
      await user.click(screen.getByRole('button', { name: 'Valider' }));

      expect(await screen.findByText('Begrunnelse kan ikke være tom eller kun inneholde mellomrom')).toBeVisible();
    });

    it('gir ingen feil når begrunnelse og årsak er fylt ut', async () => {
      render(<Wrapper godkjent={JaEllerNei.Nei} />);

      await user.type(screen.getByRole('textbox', { name: 'Begrunnelse for retur' }), 'Mangler utredning');
      await user.click(screen.getByRole('checkbox', { name: 'Annen returårsak' }));
      await user.click(screen.getByRole('button', { name: 'Valider' }));

      await waitFor(() => {
        expect(screen.queryByText('Du må gi en begrunnelse')).not.toBeInTheDocument();
        expect(screen.queryByText('Du må oppgi en årsak')).not.toBeInTheDocument();
      });
    });
  });

  it('viser feltene men gjør dem skrivebeskyttet når readOnly er true', () => {
    render(<Wrapper godkjent={JaEllerNei.Nei} readOnly />);

    expect(screen.getByRole('radiogroup', { name: /Godkjenner du vilkårsvurderingen\?/ })).toBeVisible();
    expect(screen.getByRole('textbox', { name: /Begrunnelse for retur/ })).toHaveAttribute('readonly');
    expect(screen.queryByRole('button', { name: 'Bekreft og returner' })).not.toBeInTheDocument();
  });
});
