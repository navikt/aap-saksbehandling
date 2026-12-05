import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from 'lib/test/CustomRender';
import { userEvent } from '@testing-library/user-event';
import createFetchMock from 'vitest-fetch-mock';
import { SWRConfig } from 'swr';
import { dokumentkilder, journalposterMedDokumentkilder } from 'lib/test/dokumentkilder';
import { Dokumentkilde } from 'lib/types/types';
import { Dokumentreferanser } from './Dokumentreferanser';

vi.mock('swr', async () => await vi.importActual('swr'));

const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();

beforeEach(() => {
  fetchMock.resetMocks();
  fetchMock.mockResponse(JSON.stringify({ type: 'SUCCESS', data: journalposterMedDokumentkilder }));
});

const TestSkjema = ({
  onSubmit = vi.fn(),
  initialKilder = [],
  readOnly = false,
}: {
  onSubmit?: () => void;
  initialKilder?: Dokumentkilde[];
  readOnly?: boolean;
}) => {
  const [kilder, setKilder] = useState(initialKilder);
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false, dedupingInterval: 0 }}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <Dokumentreferanser kilder={kilder} onChange={setKilder} readOnly={readOnly} />
      </form>
    </SWRConfig>
  );
};

async function åpneDokumentvelger() {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Legg til' }));
  await screen.findByRole('checkbox', { name: 'Velg Legeerklæring' });
  return user;
}

describe('Dokumentreferanser', () => {
  it('henter saksdokumenter og viser faktisk journalføringsdato, ikke opprettelsesdato', async () => {
    render(<TestSkjema />);
    await åpneDokumentvelger();

    expect(fetchMock).toHaveBeenCalledWith('/saksbehandling/api/dokumenter/sak/123', {
      method: 'GET',
      body: undefined,
    });
    expect(screen.getAllByRole('checkbox', { name: /^Velg / })).toHaveLength(2);
    expect(screen.getAllByText('20.01.2026')).toHaveLength(2);
    expect(screen.queryByText('01.01.2026')).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Velg Meldekort' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Forespørsel om dokumentasjon' })).not.toBeInTheDocument();
  });

  it('bevarer valgorden og skiller vedlegg og dokumenter med samme dokument-ID på ulike journalposter', async () => {
    const onSubmit = vi.fn();
    render(<TestSkjema onSubmit={onSubmit} />);
    const user = await åpneDokumentvelger();
    await user.click(screen.getByRole('checkbox', { name: 'Velg Annen dokumentasjon' }));
    await user.click(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' }));
    const combobox = screen.getByRole('combobox', { name: /Innkommende\/utgående/ });
    await user.click(combobox);
    await user.click(screen.getByRole('option', { name: 'Utgående' }));
    await user.click(screen.getByRole('checkbox', { name: 'Velg Forespørsel om dokumentasjon' }));
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));

    const valgte = within(screen.getByRole('list', { name: 'Valgte dokumenter' }));
    expect(valgte.getAllByRole('link').map((lenke) => lenke.textContent)).toEqual([
      'Annen dokumentasjon',
      'Legeerklæring',
      'Forespørsel om dokumentasjon',
    ]);
    expect(valgte.getByRole('link', { name: 'Legeerklæring' })).toHaveAttribute(
      'href',
      '/saksbehandling/api/dokumenter/100/200'
    );
    expect(valgte.getByRole('link', { name: 'Forespørsel om dokumentasjon' })).toHaveAttribute(
      'href',
      '/saksbehandling/api/dokumenter/101/200'
    );
    await user.click(screen.getByRole('button', { name: 'Fjern Legeerklæring' }));
    expect(valgte.getAllByRole('link')).toHaveLength(2);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('forkaster ubekreftede valg ved avbryt eller lukking og beholder bekreftede valg', async () => {
    render(<TestSkjema initialKilder={[dokumentkilder[0]]} />);
    const user = await åpneDokumentvelger();
    expect(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' })).toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: 'Velg Annen dokumentasjon' }));
    await user.click(screen.getByRole('button', { name: 'Avbryt' }));
    await åpneDokumentvelger();
    expect(screen.getByRole('checkbox', { name: 'Velg Annen dokumentasjon' })).not.toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' }));
    await user.click(screen.getByRole('button', { name: /lukk/i }));
    await åpneDokumentvelger();
    expect(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' })).toBeChecked();
  });

  it('beholder valgte meldekort når de skjules av filteret', async () => {
    render(<TestSkjema />);
    const user = await åpneDokumentvelger();
    await user.click(screen.getByRole('checkbox', { name: 'Vis meldekort' }));
    await user.click(screen.getByRole('checkbox', { name: 'Velg Meldekort' }));
    await user.click(screen.getByRole('checkbox', { name: 'Vis meldekort' }));
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));
    expect(screen.getByRole('link', { name: 'Meldekort' })).toBeVisible();
  });

  it('bevarer lagrede øyeblikksbilder ved gjenåpning selv om dokumentlisten er endret', async () => {
    const kilde = { ...dokumentkilder[0], dokumentnavn: 'Lagret navn', journalføringsdato: '2025-12-01' };
    render(<TestSkjema initialKilder={[kilde]} />);
    const user = await åpneDokumentvelger();
    await user.click(screen.getByRole('checkbox', { name: 'Velg Annen dokumentasjon' }));
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));
    expect(screen.getByRole('link', { name: 'Lagret navn' })).toBeVisible();
    expect(screen.getByText('Lagret navn (01.12.2025)')).toBeVisible();
    const forhåndsvisning = within(screen.getByRole('region', { name: 'Slik vil kildene vises i brevet' }));
    expect(forhåndsvisning.getByText('Annen dokumentasjon (20.01.2026)')).toBeVisible();
  });

  it('kan redigere og validere navnet uten å endre originaltittelen eller sende inn skjemaet', async () => {
    const onSubmit = vi.fn();
    render(<TestSkjema initialKilder={[dokumentkilder[0]]} onSubmit={onSubmit} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Rediger navn på Legeerklæring' }));
    const navnefelt = screen.getByRole('textbox', { name: 'Dokumentnavn' });
    await user.clear(navnefelt);
    await user.type(navnefelt, '   ');
    await user.click(screen.getByRole('button', { name: 'Lagre navn' }));
    expect(await screen.findByText('Du må oppgi et dokumentnavn')).toBeVisible();
    await user.clear(navnefelt);
    await user.type(navnefelt, '  Opplysninger fra lege  {Enter}');
    expect(await screen.findByRole('link', { name: 'Opplysninger fra lege' })).toBeVisible();
    expect(screen.getByText('Opplysninger fra lege (20.01.2026)')).toBeVisible();
    await åpneDokumentvelger();
    expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' })).toBeChecked();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('kan fjerne alle valg og viser ingen tom kildeliste i brevforhåndsvisningen', async () => {
    render(<TestSkjema initialKilder={[dokumentkilder[0]]} />);
    const user = await åpneDokumentvelger();
    await user.click(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' }));
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText('Vi har lagt vekt på følgende dokumenter i vurderingen:')).not.toBeInTheDocument();
  });

  it('forkaster navneendringer når redigeringen avbrytes', async () => {
    render(<TestSkjema initialKilder={[dokumentkilder[0]]} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Rediger navn på Legeerklæring' }));
    await user.clear(screen.getByRole('textbox', { name: 'Dokumentnavn' }));
    await user.type(screen.getByRole('textbox', { name: 'Dokumentnavn' }), 'Ulagret navn');
    await user.click(screen.getByRole('button', { name: 'Avbryt' }));
    expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
    expect(screen.queryByText('Ulagret navn')).not.toBeInTheDocument();
  });

  it('viser kilder og dokumentlenker i lesemodus uten å hente dokumentlisten', () => {
    render(<TestSkjema initialKilder={[dokumentkilder[0]]} readOnly />);
    const lenke = screen.getByRole('link', { name: 'Legeerklæring' });
    expect(lenke).toHaveAttribute('href', '/saksbehandling/api/dokumenter/100/200');
    expect(lenke).toHaveAttribute('target', '_blank');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([undefined, '2026-02-30T12:00:00'])(
    'avviser manglende eller ugyldig journalføringsdato: %s',
    async (dato) => {
      fetchMock.mockResponse(
        JSON.stringify({
          type: 'SUCCESS',
          data: [
            {
              ...journalposterMedDokumentkilder[0],
              relevanteDatoer: dato ? [{ ...journalposterMedDokumentkilder[0].relevanteDatoer![0], dato }] : [],
            },
          ],
        })
      );
      render(<TestSkjema />);
      await åpneDokumentvelger();
      expect(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' })).toBeDisabled();
      expect(screen.getAllByText(/Dokumentet mangler dokument-ID/)).toHaveLength(2);
      expect(screen.queryByText('01.01.2026')).not.toBeInTheDocument();
    }
  );

  it('hindrer valg og åpning av dokumenter uten tilgang', async () => {
    fetchMock.mockResponse(
      JSON.stringify({
        type: 'SUCCESS',
        data: [
          {
            ...journalposterMedDokumentkilder[0],
            dokumenter: journalposterMedDokumentkilder[0].dokumenter.map((dokument) => ({
              ...dokument,
              dokumentvarianter: dokument.dokumentvarianter.map((variant) => ({
                ...variant,
                saksbehandlerHarTilgang: false,
              })),
            })),
          },
        ],
      })
    );
    render(<TestSkjema />);
    await åpneDokumentvelger();
    expect(screen.getByRole('checkbox', { name: 'Velg Legeerklæring' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: 'Legeerklæring' })).not.toBeInTheDocument();
    expect(screen.getAllByText('Du har ikke tilgang til dokumentet.')).toHaveLength(2);
  });

  it('viser lasting og API-feil, bevarer valg og kan prøve på nytt', async () => {
    let svar!: (response: string) => void;
    fetchMock.mockResponseOnce(
      () =>
        new Promise((resolve) => {
          svar = resolve;
        })
    );
    render(<TestSkjema initialKilder={[dokumentkilder[0]]} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Legg til' }));
    expect(screen.getByRole('status')).toHaveTextContent('Henter dokumenter');
    expect(screen.getByRole('button', { name: 'Bekreft' })).toBeDisabled();
    svar(
      JSON.stringify({ type: 'ERROR', status: 500, apiException: { message: 'Dokumenttjenesten er utilgjengelig' } })
    );
    expect(await screen.findByText('Dokumenttjenesten er utilgjengelig')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Bekreft' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Prøv igjen' }));
    expect(await screen.findByRole('checkbox', { name: 'Velg Legeerklæring' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));
    expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
  });

  it('viser tom dokumentliste uten å fjerne eksisterende kildevalg', async () => {
    fetchMock.mockResponse(JSON.stringify({ type: 'SUCCESS', data: [] }));
    render(<TestSkjema initialKilder={[dokumentkilder[0]]} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Legg til' }));
    expect(await screen.findByText('Ingen dokumenter passer med de valgte filtrene.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Bekreft' }));
    expect(screen.getByRole('link', { name: 'Legeerklæring' })).toBeVisible();
  });
});
