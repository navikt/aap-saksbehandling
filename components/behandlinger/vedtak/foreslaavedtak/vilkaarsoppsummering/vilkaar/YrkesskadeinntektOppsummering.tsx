'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { YrkesskadeTabell } from 'components/behandlinger/grunnlag/yrkesskadegrunnlagberegning/yrkesskadetabell/YrkesskadeTabell';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { YrkesskadeinntektInnhold } from 'lib/types/vilkaarsoppsummering';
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
  kort: AvklaringsbehovVurdering;
}

export const YrkesskadeinntektOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'YrkesskadeinntektInnhold' ? (
        <YrkesskadeinntektDetaljer innhold={periode.innhold} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'YrkesskadeinntektInnhold' ? (
              <YrkesskadeinntektDetaljer innhold={tidligere.innhold} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
