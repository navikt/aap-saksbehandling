'use client';

import { type ReactNode, useId, useState } from 'react';
import { BodyShort, Detail, HStack, VStack } from '@navikt/ds-react';
import { ChevronDownIcon, ChevronUpIcon, ClockDashedIcon } from '@navikt/aksel-icons';
import { isBefore, parseISO, subDays } from 'date-fns';
import { mapStatus } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/vurderingStatus';
import { utledVurdertAvTekst } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import { VurderingStatusTag } from 'components/periodisering/VurderingStatusTag';
import type { PeriodeVurdering } from 'lib/types/vilkaarsoppsummering';
import { formatDatoMedMånedsnavn } from 'lib/utils/date';

interface Props {
  vurdering: PeriodeVurdering['tidligereVurderinger'][number];
  /** Første dato en ny vurdering gjelder fra. Perioden og slutten av den tidligere vurderingen strykes mot denne. */
  førsteNyePeriodeFraDato: Date | null;
  startErUendret: boolean;
  /** Om en ny vurdering har nøyaktig samme periode. Da er det vurderingen som er erstattet, ikke datoene. */
  erSammePeriodeSomNy?: boolean;
  children: ReactNode;
}

/**
 * Tidligere vurdering som lukket kort. Overskrevet start eller slutt strykes, som i vurderingskortet i steget.
 * Skiller seg fra gjeldende perioder med ikonet for tidligere vurderinger.
 */
export const TidligereVurderingKort = ({
  vurdering,
  førsteNyePeriodeFraDato,
  startErUendret,
  erSammePeriodeSomNy = false,
  children,
}: Props) => {
  const [apen, setApen] = useState(false);
  const innholdId = useId();

  const fom = vurdering.fom ? parseISO(vurdering.fom) : null;
  const tom = vurdering.tom ? parseISO(vurdering.tom) : null;
  // En avsluttet periode som slutter før den nye starter er ikke overskrevet, bare avløst.
  const erAvsluttetFørNyPeriode =
    tom != null && førsteNyePeriodeFraDato != null && isBefore(tom, førsteNyePeriodeFraDato);
  const harNyeDatoer =
    !erSammePeriodeSomNy && !erAvsluttetFørNyPeriode && fom != null && førsteNyePeriodeFraDato != null;
  // Er starten endret eller fjernet, er hele vurderingen erstattet. Ellers strykes bare slutten.
  const erHeltOverskrevet = harNyeDatoer && (!startErUendret || !isBefore(fom, førsteNyePeriodeFraDato));
  const erSluttOverskrevet = harNyeDatoer && !erHeltOverskrevet;
  const nyTom = erSluttOverskrevet ? subDays(førsteNyePeriodeFraDato, 1) : null;

  return (
    <VStack className={styles.periodekort}>
      <button
        className={styles.periodekortKnapp}
        type="button"
        aria-expanded={apen}
        aria-controls={innholdId}
        onClick={() => setApen(!apen)}
      >
        <HStack justify="space-between" align="center" wrap={false} gap="space-4">
          <HStack justify="space-between" align="center" flexGrow="1" padding="space-8">
            <HStack gap="space-8" align="center">
              <ClockDashedIcon title="Tidligere vurdering" fontSize="1.25rem" />
              <VStack>
                <BodyShort size="small" className={erHeltOverskrevet ? styles.streketUtTekst : undefined}>
                  {fom && formatDatoMedMånedsnavn(fom)} –{' '}
                  {tom && (
                    <span className={erSluttOverskrevet ? styles.streketUtTekst : undefined}>
                      {formatDatoMedMånedsnavn(tom)}
                    </span>
                  )}
                  {nyTom && <span> {formatDatoMedMånedsnavn(nyTom)}</span>}
                </BodyShort>
                {erSammePeriodeSomNy && <Detail textColor="subtle">Erstattet av ny vurdering</Detail>}
              </VStack>
            </HStack>
            <VurderingStatusTag status={mapStatus(vurdering.status) ?? undefined} />
          </HStack>
          {apen ? <ChevronUpIcon aria-hidden /> : <ChevronDownIcon aria-hidden />}
        </HStack>
      </button>
      {apen && (
        <VStack id={innholdId} className={styles.periodekortInnhold}>
          {children}
          {vurdering.vurdertAv && (
            <VStack align="end">
              <Detail>{utledVurdertAvTekst(vurdering.vurdertAv)}</Detail>
            </VStack>
          )}
        </VStack>
      )}
    </VStack>
  );
};
