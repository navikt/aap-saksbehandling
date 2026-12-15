'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { ForeløpigBehandlingsutfallOppsummering } from 'components/behandlingsutfall/ForeløpigBehandlingsutfallOppsummering';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { ForeløpigBehandlingsutfall } from 'lib/types/types';

const IndividuellBegrunnelseDetaljer = ({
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

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const IndividuellBegrunnelseOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      'begrunnelse' in innhold ? (
        <IndividuellBegrunnelseDetaljer
          begrunnelse={innhold.begrunnelse}
          foreløpigBehandlingsutfall={avklaringsbehovVurdering.foreløpigBehandlingsutfall}
        />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
