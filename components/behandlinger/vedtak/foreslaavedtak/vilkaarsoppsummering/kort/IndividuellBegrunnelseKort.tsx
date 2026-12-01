'use client';

import { VStack } from '@navikt/ds-react';
import { ForeløpigBehandlingsutfallOppsummering } from 'components/behandlingsutfall/ForeløpigBehandlingsutfallOppsummering';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';

/**
 * Individuell begrunnelse fra sykdomsvurderingen til brevet. Viser foreløpig resultat og begrunnelsen som spørsmål og
 * svar, med samme label som i skjemaet.
 */
export const IndividuellBegrunnelseKort = ({ foreløpigBehandlingsutfall, ...props }: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold }) =>
      'begrunnelse' in innhold ? (
        <VStack gap="space-16">
          {foreløpigBehandlingsutfall && (
            <ForeløpigBehandlingsutfallOppsummering foreløpigBehandlingsutfall={foreløpigBehandlingsutfall} />
          )}
          <SpørsmålOgSvar spørsmål="Derfor får du AAP / Derfor får du ikke AAP" svar={innhold.begrunnelse} />
        </VStack>
      ) : null
    }
  />
);
