'use client';

import { BodyShort, Box, Label, VStack } from '@navikt/ds-react';
import useSWR from 'swr';
import { Alert } from 'components/alert/Alert';
import { clientHentPostnummer } from 'lib/clientApi';
import { KodeverkResponse } from 'lib/types/kodeverk';
import { ForeldreansvarDto } from 'lib/types/postmottakTypes';
import { isError, isSuccess } from 'lib/utils/api';

function formaterPostnummer(postnummer: string | null | undefined, kodeverk?: KodeverkResponse) {
  const beskrivelse = postnummer ? kodeverk?.betydninger[postnummer]?.[0]?.beskrivelser.nb : undefined;
  return [postnummer, beskrivelse?.term ?? beskrivelse?.tekst].filter(Boolean).join(' ');
}

function formaterAdresse(adresse: ForeldreansvarDto['bostedsadresser'][number], kodeverk?: KodeverkResponse) {
  const { vegadresse, matrikkeladresse, utenlandskAdresse, ukjentBosted } = adresse;
  const adresselinjer = vegadresse
    ? [
        vegadresse.tilleggsnavn,
        [vegadresse.adressenavn, [vegadresse.husnummer, vegadresse.husbokstav].filter(Boolean).join('')]
          .filter(Boolean)
          .join(' '),
        formaterPostnummer(vegadresse.postnummer, kodeverk),
      ]
    : matrikkeladresse
      ? [
          matrikkeladresse.tilleggsnavn,
          formaterPostnummer(matrikkeladresse.postnummer, kodeverk),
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
  const harPostnummer = foreldreansvar.some(
    ({ harLesetilgang, bostedsadresser }) =>
      harLesetilgang &&
      bostedsadresser.some(({ vegadresse, matrikkeladresse }) => vegadresse?.postnummer || matrikkeladresse?.postnummer)
  );
  const {
    data: postnummerResponse,
    error,
    isLoading,
  } = useSWR(harPostnummer ? '/api/kodeverk/postnummer' : null, clientHentPostnummer, { revalidateOnFocus: false });
  const postnummerKodeverk = isSuccess(postnummerResponse) ? postnummerResponse.data : undefined;
  const felles = foreldreansvar.some(({ ansvar }) => ansvar === 'felles');
  const alene = foreldreansvar.length === 1 && ['mor', 'far', 'medmor'].includes(foreldreansvar[0].ansvar ?? '');
  return (
    <Box
      maxWidth="30rem"
      background="info-moderateA"
      borderColor="info-subtleA"
      borderWidth="1"
      borderRadius="12"
      padding="space-16"
    >
      <VStack gap="space-4">
        <Label>{felles ? 'Felles foreldreansvar' : alene ? 'Foreldreansvar alene' : 'Foreldreansvar'}</Label>
        {isLoading && (
          <BodyShort size="small" role="status">
            Henter poststeder …
          </BodyShort>
        )}
        {harPostnummer && (error || isError(postnummerResponse)) && (
          <Alert variant="warning">Kunne ikke hente poststeder. Prøv å laste siden på nytt.</Alert>
        )}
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
                      Adresse: {formaterAdresse(adresse, postnummerKodeverk) || 'Adresse er ikke registrert'}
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
