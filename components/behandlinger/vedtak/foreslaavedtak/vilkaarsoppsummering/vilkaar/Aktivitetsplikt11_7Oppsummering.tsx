'use client';

import { VStack } from '@navikt/ds-react';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { Aktivitetsplikt11_7Innhold, AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

interface DetaljerProps {
  innhold: Aktivitetsplikt11_7Innhold;
  fom?: string | null;
}

const Aktivitetsplikt11_7Detaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar
      spørsmål="Oppfyller brukeren aktivitetsplikten sin etter § 11-7?"
      svar={getJaNeiEllerIkkeBesvart(innhold.erOppfylt)}
    />
    {!innhold.erOppfylt && innhold.utfall && (
      <SpørsmålOgSvar
        spørsmål="Skal ytelsen stanses eller opphøres?"
        svar={innhold.utfall === 'STANS' ? 'Stans' : 'Opphør'}
      />
    )}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
    {!innhold.erOppfylt && (
      <SpørsmålOgSvar
        spørsmål="Skal fristen i forhåndsvarselet ignoreres?"
        svar={getJaNeiEllerIkkeBesvart(innhold.skalIgnorereVarselFrist)}
      />
    )}
  </VStack>
);

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

/** Brukes for både vurdering og effektuering av § 11-7. Innhold uten egen visning vises som begrunnelse. */
export const Aktivitetsplikt11_7Oppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'Aktivitetsplikt11_7Innhold' ? (
        <Aktivitetsplikt11_7Detaljer innhold={innhold} fom={meta.fom} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
