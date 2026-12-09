import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Under18Foreldreansvar } from './Under18Foreldreansvar';

it('viser begge foreldrene ved felles foreldreansvar, også uten identifikator eller adresse', () => {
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
  expect(screen.getByText('Adresse: c/o Test Mottaker, Testveien 4B, 0001')).toBeVisible();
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
});
