'use client';

import { BodyShort, HStack, VStack } from '@navikt/ds-react';
import { ReactNode, useState } from 'react';

import { CustomExpandableCard } from 'components/customexpandablecard/CustomExpandableCard';
import { VurderingStatus, VurderingStatusTag } from 'components/periodisering/VurderingStatusTag';
import { VurdertAvAnsattDetail } from 'components/vurdertav/VurdertAvAnsattDetail';
import { VurderingerMeta } from 'lib/types/types';

interface Props {
  overskrift: string;
  vurderingStatus: VurderingStatus;
  vurderingerMeta: VurderingerMeta;
  children: ReactNode;
  customTag?: ReactNode;
}

/** Lukket kort for én beslutning om sluttdato. */
export const VedtakslengdeKort = ({ overskrift, vurderingStatus, vurderingerMeta, children, customTag }: Props) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <CustomExpandableCard
      editable={false}
      expanded={expanded}
      setExpanded={setExpanded}
      heading={
        <HStack justify={'space-between'} padding={'space-8'} gap={'space-8'}>
          <BodyShort size={'small'}>{overskrift}</BodyShort>
          <HStack gap={'space-8'}>
            {customTag}
            <VurderingStatusTag status={vurderingStatus} />
          </HStack>
        </HStack>
      }
    >
      {children}
      <VStack align="end">
        <VurdertAvAnsattDetail vurdertAv={vurderingerMeta.vurdertAv} variant={'VURDERING'} />
        <VurdertAvAnsattDetail vurdertAv={vurderingerMeta.kvalitetssikretAv} variant={'KVALITETSSIKRER'} />
        <VurdertAvAnsattDetail vurdertAv={vurderingerMeta.besluttetAv} variant={'BESLUTTER'} />
      </VStack>
    </CustomExpandableCard>
  );
};
