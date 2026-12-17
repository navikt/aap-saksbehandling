'use client';

import { VStack } from '@navikt/ds-react';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { AvklaringsbehovVurdering, MeldepliktOverstyringInnhold } from 'lib/types/vilkaarsoppsummering';

const statusTekst: Record<MeldepliktOverstyringInnhold['status'], string> = {
  HAR_MELDT_SEG: 'Meldeplikt overholdt',
  IKKE_MELDT_SEG: 'Meldeplikt ikke overholdt',
  RIMELIG_GRUNN: 'Rimelig grunn',
};

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const MeldepliktOverstyringOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'MeldepliktOverstyringInnhold' ? (
        <VStack gap="space-20">
          <SpørsmålOgSvar spørsmål="Vurdering av meldeplikt" svar={statusTekst[innhold.status]} />
          <SpørsmålOgSvar spørsmål="Begrunnelse" svar={innhold.begrunnelse} />
        </VStack>
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
