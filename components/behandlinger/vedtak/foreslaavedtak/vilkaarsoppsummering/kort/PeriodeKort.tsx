'use client';

import { type ReactNode, useId, useState } from 'react';
import { BodyShort, HStack, VStack } from '@navikt/ds-react';
import { ChevronDownIcon, ChevronUpIcon } from '@navikt/aksel-icons';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import { VurdertAvAnsattDetail } from 'components/vurdertav/VurdertAvAnsattDetail';
import { VurderingStatus, VurderingStatusTag } from 'components/periodisering/VurderingStatusTag';
import type { VurderingerMeta } from 'lib/types/types';
import { formatDatoMedMånedsnavn } from 'lib/utils/date';

interface Props {
  fom: Date;
  tom: Date | null | undefined;
  vurderingStatus?: VurderingStatus;
  vurderingerMeta: VurderingerMeta;
  customTag?: ReactNode;
  children: ReactNode;
}

/** Skrivebeskyttet, lukket periodekort for oppsummeringen. Ingen ikon foran perioden, siden ingenting kan redigeres. */
export const PeriodeKort = ({ fom, tom, vurderingStatus, vurderingerMeta, customTag, children }: Props) => {
  const [åpen, setÅpen] = useState(false);
  const innholdId = useId();

  return (
    <VStack className={styles.periodekort}>
      <button
        className={styles.periodekortKnapp}
        type="button"
        aria-expanded={åpen}
        aria-controls={innholdId}
        onClick={() => setÅpen(!åpen)}
      >
        <HStack justify="space-between" align="center" wrap={false} gap="space-4">
          <HStack justify="space-between" align="center" flexGrow="1" padding="space-8">
            <BodyShort size="small">
              {formatDatoMedMånedsnavn(fom)} – {tom != null && formatDatoMedMånedsnavn(tom)}
            </BodyShort>
            <HStack gap="space-8">
              {customTag}
              <VurderingStatusTag status={vurderingStatus} />
            </HStack>
          </HStack>
          {åpen ? <ChevronUpIcon aria-hidden /> : <ChevronDownIcon aria-hidden />}
        </HStack>
      </button>
      {åpen && (
        <VStack id={innholdId} className={styles.periodekortInnhold}>
          {children}
          <VStack align="end">
            <VurdertAvAnsattDetail vurdertAv={vurderingerMeta.vurdertAv} variant="VURDERING" />
            <VurdertAvAnsattDetail vurdertAv={vurderingerMeta.kvalitetssikretAv} variant="KVALITETSSIKRER" />
            <VurdertAvAnsattDetail vurdertAv={vurderingerMeta.besluttetAv} variant="BESLUTTER" />
          </VStack>
        </VStack>
      )}
    </VStack>
  );
};
