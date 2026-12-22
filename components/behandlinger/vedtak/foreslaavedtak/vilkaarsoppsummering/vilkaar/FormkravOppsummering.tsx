'use client';

import { VStack } from '@navikt/ds-react';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { AvklaringsbehovVurdering, FormkravInnhold } from 'lib/types/vilkaarsoppsummering';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

const FormkravDetaljer = ({ innhold }: { innhold: FormkravInnhold }) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Er klager part i saken?" svar={getJaNeiEllerIkkeBesvart(innhold.erBrukerPart)} />
    <SpørsmålOgSvar
      spørsmål="Klages det på konkrete elementer i vedtaket?"
      svar={getJaNeiEllerIkkeBesvart(innhold.erKonkret)}
    />
    <SpørsmålOgSvar spørsmål="Er klagefristen overholdt?" svar={getJaNeiEllerIkkeBesvart(innhold.erFristOverholdt)} />
    {innhold.likevelBehandles != null && (
      <SpørsmålOgSvar
        spørsmål="Skal klagen likevel behandles?"
        svar={getJaNeiEllerIkkeBesvart(innhold.likevelBehandles)}
      />
    )}
    <SpørsmålOgSvar spørsmål="Er klagen signert?" svar={getJaNeiEllerIkkeBesvart(innhold.erSignert)} />
    <SpørsmålOgSvar spørsmål="Vurdering" svar={innhold.begrunnelse} />
  </VStack>
);

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const FormkravOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'FormkravInnhold' ? <FormkravDetaljer innhold={innhold} /> : <Begrunnelse innhold={innhold} />
    }
  />
);
