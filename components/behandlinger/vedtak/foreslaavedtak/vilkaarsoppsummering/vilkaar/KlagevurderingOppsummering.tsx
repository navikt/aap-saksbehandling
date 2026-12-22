'use client';

import { VStack } from '@navikt/ds-react';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type {
  AvklaringsbehovVurdering,
  KlagevurderingKontorInnhold,
  KlagevurderingNayInnhold,
} from 'lib/types/vilkaarsoppsummering';
import { hjemmelMap } from 'lib/utils/hjemmel';

type KlagevurderingInnhold = KlagevurderingKontorInnhold | KlagevurderingNayInnhold;

const innstillingTekst: Record<KlagevurderingInnhold['innstilling'], string> = {
  OPPRETTHOLD: 'Vedtak opprettholdes',
  OMGJØR: 'Vedtak omgjøres',
  DELVIS_OMGJØR: 'Delvis omgjøring',
};

const formaterHjemler = (hjemler: string[]) =>
  hjemler.map((hjemmel) => hjemmelMap[hjemmel as keyof typeof hjemmelMap] ?? hjemmel).join(', ');

const KlagevurderingDetaljer = ({ innhold }: { innhold: KlagevurderingInnhold }) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vurder klage" svar={innhold.begrunnelse} />
    {innhold.notat && <SpørsmålOgSvar spørsmål="Kommentar til klageinstans" svar={innhold.notat} />}
    <SpørsmålOgSvar spørsmål="Innstilling" svar={innstillingTekst[innhold.innstilling]} />
    {innhold.vilkårSomOmgjøres.length > 0 && (
      <SpørsmålOgSvar spørsmål="Vilkår som omgjøres" svar={formaterHjemler(innhold.vilkårSomOmgjøres)} />
    )}
    {innhold.vilkårSomOpprettholdes.length > 0 && (
      <SpørsmålOgSvar spørsmål="Vilkår som opprettholdes" svar={formaterHjemler(innhold.vilkårSomOpprettholdes)} />
    )}
  </VStack>
);

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

/** Kontor og NAY har samme innhold, så de deler visning. */
export const KlagevurderingOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'KlagevurderingKontorInnhold' || innhold.type === 'KlagevurderingNayInnhold' ? (
        <KlagevurderingDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
