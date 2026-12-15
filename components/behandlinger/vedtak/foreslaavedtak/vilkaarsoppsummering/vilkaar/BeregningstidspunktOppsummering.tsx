'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, BeregningstidspunktInnhold } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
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
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const BeregningstidspunktOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <PerioderMedTidligereVurderinger
    avklaringsbehovVurdering={avklaringsbehovVurdering}
    perioder={avklaringsbehovVurdering.vurderinger}
    visInnhold={(innhold) =>
      innhold.type === 'BeregningstidspunktInnhold' ? (
        <BeregningstidspunktDetaljer innhold={innhold} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
