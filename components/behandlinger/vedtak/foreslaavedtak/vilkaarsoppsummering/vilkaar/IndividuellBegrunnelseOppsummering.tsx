'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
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
  kort: AvklaringsbehovVurdering;
  foreløpigBehandlingsutfall?: ForeløpigBehandlingsutfall;
}

export const IndividuellBegrunnelseOppsummering = ({ kort, foreløpigBehandlingsutfall }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {'begrunnelse' in periode.innhold ? (
        <IndividuellBegrunnelseDetaljer
          begrunnelse={periode.innhold.begrunnelse}
          foreløpigBehandlingsutfall={foreløpigBehandlingsutfall}
        />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {'begrunnelse' in tidligere.innhold ? (
              <IndividuellBegrunnelseDetaljer
                begrunnelse={tidligere.innhold.begrunnelse}
                foreløpigBehandlingsutfall={foreløpigBehandlingsutfall}
              />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
