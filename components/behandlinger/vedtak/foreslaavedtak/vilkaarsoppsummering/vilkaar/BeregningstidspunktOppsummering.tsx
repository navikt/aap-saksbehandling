'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { BeregningstidspunktInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

interface DetaljerProps {
  innhold: BeregningstidspunktInnhold;
}

const årsakBeregningstidspunktTekst: Record<NonNullable<BeregningstidspunktInnhold['årsak']>, string> = {
  SYKEMELDINGSDATO: 'Sykemeldingsdato',
  KRAVDATO: 'Kravdato',
  DATO_PAA_LEGEERKLÆRING: 'Dato på legeerklæring',
  HENVIST_TIL_BEHANDLING: 'Henvist til behandling',
  UFØRETIDSPUNKT: 'Uføretidspunkt',
  SEKSTEN_ÅR_SOM_BEREGNINGSTIDSPUNKT: '16 år som beregningstidspunkt',
  ANNET: 'Annet',
};

const årsakYtterligereNedsattTekst: Record<
  NonNullable<BeregningstidspunktInnhold['ytterligereNedsattÅrsak']>,
  string
> = {
  SYKEMELDINGSDATO: 'Sykemeldingsdato',
  KRAVDATO: 'Kravdato',
  DATO_PAA_LEGEERKLÆRING: 'Dato på legeerklæring',
  HENVIST_TIL_BEHANDLING: 'Henvist til behandling',
  UFØRETIDSPUNKT: 'Uføretidspunkt',
  ANNET: 'Annet',
  YTTERLIGERE_NEDSATT: 'Ytterligere nedsatt',
  ØKT_UFØREGRAD: 'Økt uføregrad',
  IKKE_BETYDNING_IKKE_RELEVANT: 'Ikke betydning / ikke relevant',
};

const BeregningstidspunktDetaljer = ({ innhold }: DetaljerProps) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Datoen da arbeidsevnen ble nedsatt"
      svar={formaterDatoForFrontend(innhold.nedsattArbeidsevneDato)}
    />
    {innhold.årsak && (
      <SpørsmålOgSvar spørsmål="Årsak til beregningstidspunkt" svar={årsakBeregningstidspunktTekst[innhold.årsak]} />
    )}
    {innhold.ytterligereNedsattBegrunnelse && (
      <SpørsmålOgSvar
        spørsmål="Vurder når brukeren fikk ytterligere nedsatt arbeidsevne"
        svar={innhold.ytterligereNedsattBegrunnelse}
      />
    )}
    {innhold.ytterligereNedsattArbeidsevneDato && (
      <SpørsmålOgSvar
        spørsmål="Datoen da arbeidsevnen ble ytterligere nedsatt"
        svar={formaterDatoForFrontend(innhold.ytterligereNedsattArbeidsevneDato)}
      />
    )}
    {innhold.ytterligereNedsattÅrsak && (
      <SpørsmålOgSvar
        spørsmål="Årsak til ytterligere nedsatt tidspunkt"
        svar={årsakYtterligereNedsattTekst[innhold.ytterligereNedsattÅrsak]}
      />
    )}
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const BeregningstidspunktOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'BeregningstidspunktInnhold' ? (
        <BeregningstidspunktDetaljer innhold={periode.innhold} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'BeregningstidspunktInnhold' ? (
              <BeregningstidspunktDetaljer innhold={tidligere.innhold} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
