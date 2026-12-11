'use client';

import { BodyShort, Box, HStack, Label, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';

import {
  antallDagerIKalenderår,
  kalenderårIPerioder,
  MAKS_DAGER_PER_KALENDERÅR,
  Periode,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';

type Props = {
  /** Vedtatte opphold som beholdes, og nye godkjente opphold. */
  godkjentePerioder: Periode[];
  /** Opphold som er lagt til eller fjernet i denne behandlingen. Bestemmer hvilke kalenderår som vises. */
  nyePerioder: Periode[];
};

export const DagerGodkjentPerKalenderår = ({ godkjentePerioder, nyePerioder }: Props) => {
  const kalenderår = kalenderårIPerioder(nyePerioder);

  if (kalenderår.length === 0) {
    return null;
  }

  return (
    <VStack gap="space-8">
      {kalenderår.map((år) => {
        const dager = antallDagerIKalenderår(godkjentePerioder, år);
        return (
          <VStack key={år} gap="space-8">
            <Box background="success-moderateA" borderRadius="12" padding="space-16">
              <HStack justify="space-between">
                <Label as="p">Antall dager godkjent i {år}</Label>
                <BodyShort>{dager} dager</BodyShort>
              </HStack>
            </Box>
            {dager > MAKS_DAGER_PER_KALENDERÅR && (
              <Alert variant="warning">
                Godkjente opphold i {år} er til sammen {dager} dager. Grensen er 4 uker ({MAKS_DAGER_PER_KALENDERÅR}{' '}
                dager) per kalenderår.
              </Alert>
            )}
          </VStack>
        );
      })}
    </VStack>
  );
};
