import { BodyShort, Box, VStack } from '@navikt/ds-react';
import { ForeldreansvarDto } from 'lib/types/postmottakTypes';
import styles from './Under18.module.css';

function formaterAdresse(adresse: ForeldreansvarDto['bostedsadresser'][number]) {
  const { vegadresse, matrikkeladresse, utenlandskAdresse, ukjentBosted } = adresse;
  const adresselinjer = vegadresse
    ? [
        vegadresse.tilleggsnavn,
        [vegadresse.adressenavn, [vegadresse.husnummer, vegadresse.husbokstav].filter(Boolean).join('')]
          .filter(Boolean)
          .join(' '),
        vegadresse.postnummer,
      ]
    : matrikkeladresse
      ? [
          matrikkeladresse.tilleggsnavn,
          matrikkeladresse.postnummer,
          matrikkeladresse.kommunenummer && `Kommune: ${matrikkeladresse.kommunenummer}`,
        ]
      : utenlandskAdresse
        ? [
            utenlandskAdresse.adressenavnNummer,
            utenlandskAdresse.bygningEtasjeLeilighet,
            utenlandskAdresse.postboksNummerNavn,
            [utenlandskAdresse.postkode, utenlandskAdresse.bySted].filter(Boolean).join(' '),
            utenlandskAdresse.regionDistriktOmråde,
            utenlandskAdresse.landkode,
          ]
        : ukjentBosted
          ? ['Ukjent bosted', ukjentBosted.bostedskommune && `Kommune: ${ukjentBosted.bostedskommune}`]
          : [];
  return [adresse.coAdressenavn && `c/o ${adresse.coAdressenavn}`, ...adresselinjer].filter(Boolean).join(', ');
}

export function Under18Foreldreansvar({ foreldreansvar }: { foreldreansvar: ForeldreansvarDto[] }) {
  const felles = foreldreansvar.some(({ ansvar }) => ansvar === 'felles');
  const alene = foreldreansvar.length === 1 && ['mor', 'far', 'medmor'].includes(foreldreansvar[0].ansvar ?? '');
  return (
    <Box className={styles.faktaboks} background="info-soft" borderRadius="12" padding="space-16">
      <VStack gap="space-8">
        <BodyShort size="small" weight="semibold">
          {felles ? 'Felles foreldreansvar' : alene ? 'Foreldreansvar alene' : 'Foreldreansvar'}
        </BodyShort>
        {felles && (
          <BodyShort size="small">Foreldrene har felles foreldreansvar og begge må signere samtykkeskjema.</BodyShort>
        )}
        {alene && (
          <BodyShort size="small">
            En av foreldrene har foreldreansvaret alene, og derfor trenger bare den med foreldreansvar å signere
            samtykkeskjema.
          </BodyShort>
        )}
        {foreldreansvar.length === 0 && (
          <BodyShort size="small">Ingen opplysninger om foreldreansvar er registrert.</BodyShort>
        )}
        {foreldreansvar.map(({ harLesetilgang, navn, bostedsadresser }, index) => (
          <div key={index}>
            {harLesetilgang ? (
              <>
                <BodyShort size="small" weight="semibold">
                  {[navn?.fornavn, navn?.mellomnavn, navn?.etternavn].filter(Boolean).join(' ') ||
                    'Navn er ikke registrert'}
                </BodyShort>
                {bostedsadresser.length > 0 ? (
                  bostedsadresser.map((adresse, adresseIndex) => (
                    <BodyShort size="small" key={adresseIndex}>
                      Adresse: {formaterAdresse(adresse) || 'Adresse er ikke registrert'}
                    </BodyShort>
                  ))
                ) : (
                  <BodyShort size="small">Adresse er ikke registrert</BodyShort>
                )}
              </>
            ) : (
              <BodyShort size="small">Du har ikke lesetilgang til opplysninger om denne forelderen.</BodyShort>
            )}
          </div>
        ))}
      </VStack>
    </Box>
  );
}
