'use client';

import { VStack } from '@navikt/ds-react';
import {
  KortProps,
  KortRamme,
} from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/KortRamme';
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

const ForutgåendeMedlemskapVisning = ({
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

/** Forutgående medlemskap. Brukes også ved manuell overstyring. */
export const ForutgåendeMedlemskapKort = (props: KortProps) => (
  <KortRamme
    {...props}
    visInnhold={({ innhold, fom }) =>
      innhold.type === 'ForutgåendeMedlemskapInnhold' ? (
        <ForutgåendeMedlemskapVisning innhold={innhold} fom={fom} />
      ) : null
    }
  />
);
