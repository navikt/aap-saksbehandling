'use client';

import { ExpansionCard, VStack } from '@navikt/ds-react';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Kort } from 'components/kort/Kort';
import type { ForeløpigBehandlingsutfall, SamordningGraderingGrunnlag } from 'lib/types/types';
import type { VilkårsoppsummeringKort } from 'lib/types/vilkaarsoppsummering';
import { Behovstype, mapBehovskodeTilBehovstype } from 'lib/utils/form';

interface Props {
  kort: VilkårsoppsummeringKort;
  id: string;
  nummer: number;
  foreløpigBehandlingsutfall?: ForeløpigBehandlingsutfall;
  samordningGrunnlag?: SamordningGraderingGrunnlag;
}

export const Vilkårskort = ({ kort, id, nummer, foreløpigBehandlingsutfall, samordningGrunnlag }: Props) => {
  const tittel =
    kort.avklaringsbehovKode === Behovstype.AVKLAR_SAMORDNING_ANDRE_STATLIGE_YTELSER
      ? 'Fradrag ved andre statlige ytelser'
      : mapBehovskodeTilBehovstype(kort.avklaringsbehovKode) || 'Vurdering';

  const innhold = (
    <VStack gap="space-8">
      {kort.perioder.map((periode, index) => (
        <Vurderingsperiode
          key={index}
          kort={kort}
          periode={periode}
          foreløpigBehandlingsutfall={foreløpigBehandlingsutfall}
          samordningGrunnlag={samordningGrunnlag}
        />
      ))}
    </VStack>
  );

  const harPeriodiserteVurderinger = kort.perioder.some((periode) => Boolean(periode.fom));
  if (harPeriodiserteVurderinger) {
    return (
      <section aria-label={`${tittel}, kort ${nummer}`} id={id}>
        <Kort heading={tittel} background="default">
          {innhold}
        </Kort>
      </section>
    );
  }

  return (
    <ExpansionCard aria-label={`${tittel}, kort ${nummer}`} id={id} size="small" defaultOpen={false}>
      <ExpansionCard.Header>
        <ExpansionCard.Title size="small">{tittel}</ExpansionCard.Title>
      </ExpansionCard.Header>
      <ExpansionCard.Content>{innhold}</ExpansionCard.Content>
    </ExpansionCard>
  );
};
