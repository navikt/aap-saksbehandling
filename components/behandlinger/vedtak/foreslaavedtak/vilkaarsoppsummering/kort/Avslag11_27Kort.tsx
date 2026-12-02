'use client';

import { TasklistIcon } from '@navikt/aksel-icons';
import { BodyShort, Box, HStack, VStack } from '@navikt/ds-react';
import { Avslag11_27TidligereVurdering } from 'components/behandlinger/samordning/avslag11_27/avslag11_27tidligerevurdering/Avslag11_27TidligereVurdering';
import { tilAvslag11_27vurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/innholdAdaptere';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Avslag11_27Kort.module.css';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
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

/** Avslag etter § 11-27. Hver vurdering vises under kravet den gjelder, likt som i vurderingssteget. */
export const Avslag11_27Kort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      innhold.type === 'Avslag11_27Innhold' ? (
        <Avslag11_27TidligereVurdering vurdering={tilAvslag11_27vurdering(innhold)} />
      ) : null
    }
    omslag={({ innhold }, visning) => {
      if (innhold.type !== 'Avslag11_27Innhold' || !innhold.krav) {
        return visning;
      }
      const krav = innhold.krav;

      return (
        <Box background="default" padding="space-0" borderRadius="12" borderWidth="1" borderColor="neutral-subtle">
          <Box background="neutral-soft" padding="space-12" className={styles.kravHeader}>
            <HStack gap="space-80" align="center" wrap>
              <HStack gap="space-16" align="center">
                <TasklistIcon fontSize="1.5rem" aria-hidden />
                <KravFelt tittel="Krav" verdi={krav.søknadsdokument} />
              </HStack>
              <KravFelt tittel="Type" verdi={kravTypeLabels[krav.type] ?? krav.type} />
              <KravFelt tittel="Søknadsdato" verdi={formaterDatoForFrontend(krav.søknadsdato)} />
              <KravFelt tittel="Mulig rett fra" verdi={formaterDatoForFrontend(krav.muligRettighetFra)} />
            </HStack>
          </Box>
          <Box padding="space-16">{visning}</Box>
        </Box>
      );
    }}
  />
);
