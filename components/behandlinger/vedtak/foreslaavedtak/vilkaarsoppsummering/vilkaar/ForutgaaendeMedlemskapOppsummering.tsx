'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { ForutgåendeMedlemskapInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

const UNNTAK_A =
  'a: Ja, brukeren har vært medlem i folketrygden i minst ett år umiddelbart før krav om ytelsen settes fram, og var medlem i folketrygden da arbeidsevnen ble nedsatt med minst halvparten, og etter fylte 16 år har perioder med medlemskap som minst tilsvarer perioder uten medlemskap';
const UNNTAK_B =
  'b: Ja, brukeren har vært medlem i folketrygden i minst ett år umiddelbart før krav om ytelsen settes fram, og har etter fylte 16 år vært medlem i folketrygden med unntak av maksimum fem år.';

/** Svaret på unntaksvilkårene med samme alternativtekst som i vurderingsskjemaet. */
function unntaksvilkårSvar(innhold: ForutgåendeMedlemskapInnhold): string {
  if (innhold.varMedlemMedNedsattArbeidsevne === true) {
    return UNNTAK_A;
  }
  if (innhold.medlemMedUnntakAvMaksFemAar === true) {
    return UNNTAK_B;
  }
  return 'Nei';
}

const ForutgåendeMedlemskapDetaljer = ({
  innhold,
  fom,
}: {
  innhold: ForutgåendeMedlemskapInnhold;
  fom?: string | null;
}) => (
  <VStack gap="space-20">
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vurder brukerens forutgående medlemskap" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Har brukeren fem års forutgående medlemskap i folketrygden jf. § 11-2?"
      svar={innhold.harForutgåendeMedlemskap ? 'Ja' : 'Nei'}
    />
    {!innhold.harForutgåendeMedlemskap && (
      <SpørsmålOgSvar spørsmål="Oppfyller brukeren noen av unntaksvilkårene?" svar={unntaksvilkårSvar(innhold)} />
    )}
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const ForutgåendeMedlemskapOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'ForutgåendeMedlemskapInnhold' ? (
        <ForutgåendeMedlemskapDetaljer innhold={periode.innhold} fom={periode.fom} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'ForutgåendeMedlemskapInnhold' ? (
              <ForutgåendeMedlemskapDetaljer innhold={tidligere.innhold} fom={tidligere.fom} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
