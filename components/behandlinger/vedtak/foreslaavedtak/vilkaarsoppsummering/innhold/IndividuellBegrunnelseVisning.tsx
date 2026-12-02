'use client';

import { VStack } from '@navikt/ds-react';
import { ForeløpigBehandlingsutfallOppsummering } from 'components/behandlingsutfall/ForeløpigBehandlingsutfallOppsummering';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { ForeløpigBehandlingsutfall } from 'lib/types/types';

export const IndividuellBegrunnelseVisning = ({
  begrunnelse,
  foreløpigBehandlingsutfall,
}: {
  begrunnelse: string;
  foreløpigBehandlingsutfall?: ForeløpigBehandlingsutfall;
}) => (
  <VStack gap="space-16">
    {foreløpigBehandlingsutfall && (
      <ForeløpigBehandlingsutfallOppsummering foreløpigBehandlingsutfall={foreløpigBehandlingsutfall} />
    )}
    <SpørsmålOgSvar spørsmål="Derfor får du AAP / Derfor får du ikke AAP" svar={begrunnelse} />
  </VStack>
);
