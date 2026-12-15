'use client';

import { BodyShort, Label, VStack } from '@navikt/ds-react';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart, JaEllerNei } from 'lib/utils/form';
import type { YrkesskadeInnhold } from 'lib/types/vilkaarsoppsummering';
import { useForm } from 'react-hook-form';

import { YrkesskadeMedSkadeDatoFormFields } from 'components/behandlinger/sykdom/yrkesskade/Yrkesskade';
import { YrkesskadeVurderingTabell } from 'components/behandlinger/sykdom/yrkesskade/YrkesskadeVurderingTabell';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';

interface Props {
  innhold: YrkesskadeInnhold;
}

function oppgittISøknadTilTekst(oppgitt?: boolean | null) {
  if (oppgitt === true) return 'Ja';
  if (oppgitt === false) return 'Nei';
  return 'Mangler informasjon';
}

/** Skrivebeskyttet variant av yrkesskadeskjemaet. Tabellen gjenbrukes fra skjemaet med readOnly. */
export const YrkesskadeInnholdVisning = ({ innhold }: Props) => {
  const erÅrsakssammenheng = innhold.erÅrsakssammenheng ? JaEllerNei.Ja : JaEllerNei.Nei;
  const yrkesskader = innhold.yrkesskader.map((skade) => ({
    ref: skade.ref,
    kilde: skade.kilde,
    saksnummer: skade.saksnummer,
    skadedato: skade.skadedato,
    manuellYrkesskadeDato: skade.manuellYrkesskadeDato ? formaterDatoForFrontend(skade.manuellYrkesskadeDato) : null,
    erTilknyttet: skade.erTilknyttet,
    vedtaksdato: skade.vedtaksdato,
    skadeart: skade.skadeart,
    diagnose: skade.diagnose,
    skadekombinasjoner: skade.skadekombinasjoner,
    skadekombinasjonerTekst: skade.skadekombinasjonerTekst,
  }));

  const form = useForm<YrkesskadeMedSkadeDatoFormFields>({
    defaultValues: { relevanteYrkesskadeSaker: yrkesskader },
  });

  return (
    <VStack gap="space-20">
      <VStack gap="space-4">
        <Label size="medium">Relevant informasjon fra søknad</Label>
        <BodyShort size="small">
          {`Har du yrkesskade eller yrkessykdom som påvirker hvor mye du kan arbeide? ${oppgittISøknadTilTekst(innhold.oppgittYrkesskadeISøknad)}`}
        </BodyShort>
      </VStack>
      <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
      <SpørsmålOgSvar
        spørsmål="Finnes det en årsakssammenheng mellom yrkesskade og nedsatt arbeidsevne?"
        svar={getJaNeiEllerIkkeBesvart(innhold.erÅrsakssammenheng)}
      />
      {yrkesskader.length > 0 && (
        <VStack>
          <Label size="small" spacing>
            Tilknytt eventuelle yrkesskader som er helt eller delvis årsak til den nedsatte arbeidsevnen.
          </Label>
          <YrkesskadeVurderingTabell
            form={form}
            readOnly
            yrkesskader={yrkesskader}
            update={() => {}}
            erÅrsakssammenheng={erÅrsakssammenheng}
          />
        </VStack>
      )}
      {innhold.erÅrsakssammenheng && innhold.andelAvNedsettelsen != null && (
        <SpørsmålOgSvar
          spørsmål="Hvor stor andel totalt av nedsatt arbeidsevne skyldes yrkesskadene? (%)"
          svar={`${innhold.andelAvNedsettelsen}`}
        />
      )}
    </VStack>
  );
};
