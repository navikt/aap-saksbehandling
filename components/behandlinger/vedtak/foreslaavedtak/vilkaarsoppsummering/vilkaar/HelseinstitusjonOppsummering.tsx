'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { HelseinstitusjonInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';

interface DetaljerProps {
  innhold: HelseinstitusjonInnhold;
  fom?: string | null;
  erReduksjon: boolean;
}

const HelseinstitusjonDetaljer = ({ innhold, fom, erReduksjon }: DetaljerProps) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar spørsmål="Får brukeren fri kost og losji?" svar={getJaEllerNei(innhold.faarFriKostOgLosji)} />
    {innhold.forsoergerEktefelle != null && (
      <SpørsmålOgSvar
        spørsmål="Forsørger brukeren ektefelle eller tilsvarende?"
        svar={getJaEllerNei(innhold.forsoergerEktefelle)}
      />
    )}
    {innhold.harFasteUtgifter != null && (
      <SpørsmålOgSvar
        spørsmål="Har bruker faste utgifter som er nødvendig for å beholde bolig eller eiendeler?"
        svar={getJaEllerNei(innhold.harFasteUtgifter)}
      />
    )}
    {erReduksjon && fom && (
      <SpørsmålOgSvar spørsmål="Oppgi dato for reduksjon av AAP" svar={formaterDatoForFrontend(fom)} />
    )}
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const HelseinstitusjonOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'HelseinstitusjonInnhold' ? (
        <HelseinstitusjonDetaljer
          innhold={periode.innhold}
          fom={periode.fom}
          erReduksjon={periode.status === 'REDUKSJON'}
        />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'HelseinstitusjonInnhold' ? (
              <HelseinstitusjonDetaljer
                innhold={tidligere.innhold}
                fom={tidligere.fom}
                erReduksjon={tidligere.status === 'REDUKSJON'}
              />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
