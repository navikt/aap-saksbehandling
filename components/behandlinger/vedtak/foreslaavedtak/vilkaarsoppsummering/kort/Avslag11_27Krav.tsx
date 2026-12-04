'use client';

import { TasklistIcon } from '@navikt/aksel-icons';
import { BodyShort, Box, HStack, VStack } from '@navikt/ds-react';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Avslag11_27Kort.module.css';
import type { ReactNode } from 'react';
import type { Avslag11_27Innhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

const kravTypeLabels: Record<string, string> = {
  RELEVANT_KRAV: 'Nytt krav om AAP',
  TRUKKET_SØKNAD: 'Trukket søknad',
  KLAGE: 'Klage',
  TILLEGGSOPPLYSNING: 'Tilleggsopplysning',
};

function KravFelt({ tittel, verdi }: { tittel: string; verdi: string }) {
  return (
    <VStack gap="space-4">
      <BodyShort size="small" weight="semibold">
        {tittel}
      </BodyShort>
      <BodyShort size="small">{verdi}</BodyShort>
    </VStack>
  );
}

export const Avslag11_27Krav = ({
  krav,
  children,
}: {
  krav: NonNullable<Avslag11_27Innhold['krav']>;
  children: ReactNode;
}) => (
  <Box background="default" padding="space-0" borderRadius="12" borderWidth="1" borderColor="neutral-subtle">
    <Box background="neutral-soft" padding="space-12" className={styles.kravHeader}>
      <HStack gap="space-80" align="center" wrap>
        <HStack gap="space-16" align="center">
          <TasklistIcon fontSize="1.5rem" aria-hidden />
          <KravFelt tittel="Krav" verdi={krav.søknadsdokument ?? '-'} />
        </HStack>
        <KravFelt tittel="Type" verdi={kravTypeLabels[krav.type] ?? krav.type} />
        <KravFelt
          tittel="Søknadsdato"
          verdi={krav.søknadsdato ? formaterDatoForFrontend(krav.søknadsdato) : '-'}
        />
        <KravFelt tittel="Mulig rett fra" verdi={formaterDatoForFrontend(krav.muligRettighetFra)} />
      </HStack>
    </Box>
    <Box padding="space-16">{children}</Box>
  </Box>
);
