import { render as testingRender, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { ReactElement } from 'react';
import { SWRConfig } from 'swr';
import { clientHentPostnummer } from 'lib/clientApi';
import { Under18Foreldreansvar } from './Under18Foreldreansvar';

vi.unmock('swr');
vi.mock('lib/clientApi', () => ({ clientHentPostnummer: vi.fn() }));

function render(ui: ReactElement) {
  return testingRender(<SWRConfig value={{ provider: () => new Map() }}>{ui}</SWRConfig>);
}

beforeEach(() => {
  vi.mocked(clientHentPostnummer).mockReset();
  vi.mocked(clientHentPostnummer).mockResolvedValue({
    type: 'SUCCESS',
    status: 200,
    data: {
      betydninger: {
        '0001': [
          {
            gyldigFra: '1900-01-01',
            gyldigTil: '9999-12-31',
            beskrivelser: { nb: { term: 'OSLO', tekst: 'Oslo' } },
          },
        ],
      },
    },
  });
});

it('viser begge foreldrene og poststed etter postnummer, også uten identifikator eller adresse', async () => {
  render(
    <Under18Foreldreansvar
      foreldreansvar={[
        {
          ansvar: 'felles',
          harLesetilgang: true,
          navn: { fornavn: 'Test', mellomnavn: 'Mellomnavn', etternavn: 'Forelder' },
          bostedsadresser: [
            {
              coAdressenavn: 'Test Mottaker',
              vegadresse: { adressenavn: 'Testveien', husnummer: '4', husbokstav: 'B', postnummer: '0001' },
            },
          ],
        },
        {
          ansvar: 'felles',
          harLesetilgang: true,
          navn: { fornavn: 'Annen', etternavn: 'Forelder' },
          bostedsadresser: [],
        },
      ]}
    />
  );

  expect(screen.getByText('Felles foreldreansvar')).toBeVisible();
  expect(screen.getByText('Foreldrene har felles foreldreansvar og begge må signere samtykkeskjema.')).toBeVisible();
  expect(screen.getByText('Test Mellomnavn Forelder')).toBeVisible();
  expect(await screen.findByText('Adresse: c/o Test Mottaker, Testveien 4B, 0001 OSLO')).toBeVisible();
  expect(screen.getByText('Annen Forelder')).toBeVisible();
  expect(screen.getByText('Adresse er ikke registrert')).toBeVisible();
});

it('viser foreldreansvar alene og utenlandsk adresse', () => {
  render(
    <Under18Foreldreansvar
      foreldreansvar={[
        {
          ansvar: 'mor',
          harLesetilgang: true,
          navn: { fornavn: 'Test', etternavn: 'Forelder' },
          bostedsadresser: [
            {
              utenlandskAdresse: {
                adressenavnNummer: 'Testgatan 4',
                postkode: '12345',
                bySted: 'Teststad',
                landkode: 'SWE',
              },
            },
          ],
        },
      ]}
    />
  );

  expect(screen.getByText('Foreldreansvar alene')).toBeVisible();
  expect(screen.getByText(/derfor trenger bare den med foreldreansvar å signere/)).toBeVisible();
  expect(screen.getByText('Adresse: Testgatan 4, 12345 Teststad, SWE')).toBeVisible();
  expect(clientHentPostnummer).not.toHaveBeenCalled();
});

it('viser ikke navn eller adresse uten lesetilgang', () => {
  render(
    <Under18Foreldreansvar
      foreldreansvar={[
        {
          ansvar: 'felles',
          harLesetilgang: false,
          navn: { fornavn: 'Skjult', etternavn: 'Forelder' },
          bostedsadresser: [{ vegadresse: { adressenavn: 'Skjult adresse' } }],
        },
      ]}
    />
  );

  expect(screen.getByText('Du har ikke lesetilgang til opplysninger om denne forelderen.')).toBeVisible();
  expect(screen.queryByText('Skjult Forelder')).not.toBeInTheDocument();
  expect(screen.queryByText(/Skjult adresse/)).not.toBeInTheDocument();
  expect(clientHentPostnummer).not.toHaveBeenCalled();
});

it.each([
  { postnummer: '0001', forventet: 'Eiendommen, 0001 OSLO, Kommune: 0301' },
  { postnummer: '9998', forventet: 'Eiendommen, 9998, Kommune: 0301' },
  { postnummer: undefined, forventet: 'Eiendommen, Kommune: 0301' },
])('viser matrikkeladresse med postnummer $postnummer', async ({ postnummer, forventet }) => {
  render(
    <Under18Foreldreansvar
      foreldreansvar={[
        {
          ansvar: 'far',
          harLesetilgang: true,
          bostedsadresser: [{ matrikkeladresse: { tilleggsnavn: 'Eiendommen', postnummer, kommunenummer: '0301' } }],
        },
      ]}
    />
  );

  expect(await screen.findByText(`Adresse: ${forventet}`)).toBeVisible();
  await waitFor(() => expect(screen.queryByText('Henter poststeder …')).not.toBeInTheDocument());
  expect(clientHentPostnummer).toHaveBeenCalledTimes(postnummer ? 1 : 0);
});

it('beholder adressen og viser en advarsel dersom poststeder ikke kan hentes', async () => {
  vi.mocked(clientHentPostnummer).mockResolvedValueOnce({
    type: 'ERROR',
    status: 503,
    apiException: { message: 'Utilgjengelig' },
  });
  render(
    <Under18Foreldreansvar
      foreldreansvar={[
        {
          ansvar: 'mor',
          harLesetilgang: true,
          bostedsadresser: [{ vegadresse: { adressenavn: 'Testveien', husnummer: '4', postnummer: '0001' } }],
        },
      ]}
    />
  );

  expect(await screen.findByText('Kunne ikke hente poststeder. Prøv å laste siden på nytt.')).toBeVisible();
  expect(screen.getByText('Adresse: Testveien 4, 0001')).toBeVisible();
});
