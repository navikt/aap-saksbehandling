'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, YrkesskadeinntektInnhold } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { YrkesskadeTabell } from 'components/behandlinger/grunnlag/yrkesskadegrunnlagberegning/yrkesskadetabell/YrkesskadeTabell';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterTilNok } from 'lib/utils/string';

interface DetaljerProps {
  innhold: YrkesskadeinntektInnhold;
}

const YrkesskadeinntektDetaljer = ({ innhold }: DetaljerProps) => (
  <VStack gap="space-20">
    {innhold.yrkesskade && (
      <YrkesskadeTabell
        yrkesskader={[
          {
            ...innhold.yrkesskade,
            saksnummer: innhold.yrkesskade.saksnummer ?? undefined,
            skadedato: innhold.yrkesskade.skadedato ?? innhold.yrkesskade.manuellYrkesskadeDato ?? undefined,
            vedtaksdato: innhold.yrkesskade.vedtaksdato ?? undefined,
            skadeart: innhold.yrkesskade.skadeart ?? undefined,
            diagnose: innhold.yrkesskade.diagnose ?? undefined,
            skadekombinasjoner: innhold.yrkesskade.skadekombinasjoner ?? undefined,
            skadekombinasjonerTekst: innhold.yrkesskade.skadekombinasjonerTekst ?? undefined,
          },
        ]}
      />
    )}
    <SpørsmålOgSvar
      spørsmål="Begrunnelse for anslått årlig arbeidsinntekt for skadetidspunkt"
      svar={innhold.begrunnelse}
    />
    <SpørsmålOgSvar
      spørsmål="Anslått årlig arbeidsinntekt på skadetidspunkt"
      svar={formaterTilNok(innhold.antattÅrligInntekt)}
    />
  </VStack>
);

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const YrkesskadeinntektOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'YrkesskadeinntektInnhold' ? (
        <YrkesskadeinntektDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
