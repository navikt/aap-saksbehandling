'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { ArbeidsopptrappingInnhold, AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

interface DetaljerProps {
  innhold: ArbeidsopptrappingInnhold;
  fom?: string | null;
}

const ArbeidsopptrappingDetaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra?" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Har brukeren en reell mulighet til å trappe opp til en 100% stilling?"
      svar={getJaNeiEllerIkkeBesvart(innhold.reellMulighetTilOpptrapping)}
    />
    <SpørsmålOgSvar
      spørsmål="Har brukeren rett til AAP i arbeidsopptrapping etter § 11-23 6. ledd?"
      svar={getJaNeiEllerIkkeBesvart(innhold.rettPaaAAPIOpptrapping)}
    />
  </VStack>
);

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const ArbeidsopptrappingOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'ArbeidsopptrappingInnhold' ? (
        <ArbeidsopptrappingDetaljer innhold={innhold} fom={meta.fom} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
