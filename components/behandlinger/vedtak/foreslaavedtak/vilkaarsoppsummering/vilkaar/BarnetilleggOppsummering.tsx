'use client';

import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering, BarnetilleggInnhold } from 'lib/types/vilkaarsoppsummering';
import { BodyShort, Box, Detail, HStack, VStack } from '@navikt/ds-react';
import { ChildEyesIcon, QuestionmarkDiamondIcon } from '@navikt/aksel-icons';
import { kalkulerAlder } from 'components/behandlinger/alder/Alder';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';

interface DetaljerProps {
  innhold: BarnetilleggInnhold;
  fom?: string | null;
}

const BarnetilleggDetaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Vurder om brukeren har rett til barnetillegg" svar={innhold.begrunnelse} />
    {innhold.erFosterforelder != null && (
      <SpørsmålOgSvar
        spørsmål="Har fosterhjemsordningen vart i to år eller er den av varig karakter?"
        svar={getJaEllerNei(innhold.erFosterforelder)}
      />
    )}
    {innhold.erFosterforelder !== false && (
      <SpørsmålOgSvar
        spørsmål="Skal brukeren få barnetillegg for barnet?"
        svar={getJaEllerNei(innhold.harForeldreAnsvar)}
      />
    )}
    {fom && (
      <SpørsmålOgSvar
        spørsmål={innhold.harForeldreAnsvar ? 'Barnetillegget gis fra' : 'Forsørgeransvar opphører fra'}
        svar={formaterDatoForFrontend(fom)}
      />
    )}
  </VStack>
);

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

type Periode = AvklaringsbehovVurdering['vurderinger'][number];

const barnNøkkel = ({ innhold }: Periode): string =>
  innhold.type === 'BarnetilleggInnhold' ? (innhold.ident ?? `${innhold.navn}|${innhold.fødselsdato}`) : '';

/** Navn, ident og alder på samme format som i barnetillegg-steget. */
const barnTekst = (innhold: BarnetilleggInnhold): string => {
  const navnOgIdent = [innhold.navn ?? 'Ukjent navn', innhold.ident].filter(Boolean).join(', ');
  const alder = innhold.fødselsdato ? kalkulerAlder(new Date(innhold.fødselsdato)) : 'Ukjent fødselsdato';
  return `${navnOgIdent} (${alder})`;
};

const BarnOverskrift = ({ innhold }: { innhold: BarnetilleggInnhold }) => (
  <Box background="neutral-soft" padding="space-12" borderRadius="12">
    <HStack gap="space-8" align="center" wrap={false}>
      {innhold.erFolkeregisterbarn ? (
        <ChildEyesIcon title={`registrert barn ${innhold.ident ?? ''}`.trim()} fontSize="2rem" />
      ) : (
        <QuestionmarkDiamondIcon title="manuelt barn ikon" fontSize="2rem" />
      )}
      <VStack gap="space-4">
        <Detail textColor="subtle">Barn</Detail>
        <BodyShort size="small" weight="semibold">
          {barnTekst(innhold)}
        </BodyShort>
        {innhold.fødselsdato && (
          <BodyShort size="small">Født: {formaterDatoForFrontend(innhold.fødselsdato)}</BodyShort>
        )}
      </VStack>
    </HStack>
  </Box>
);

/** Samler periodene per barn under én overskrift med barnets identitet. */
export const BarnetilleggOppsummering = ({ avklaringsbehovVurdering }: Props) => {
  const perBarn = new Map<string, Periode[]>();
  for (const periode of avklaringsbehovVurdering.vurderinger) {
    const nøkkel = barnNøkkel(periode);
    perBarn.set(nøkkel, [...(perBarn.get(nøkkel) ?? []), periode]);
  }

  return (
    <VStack gap="space-16">
      {[...perBarn].map(([nøkkel, perioder]) => {
        const førsteInnhold = perioder[0].innhold;
        return (
          <VStack key={nøkkel} gap="space-8">
            {førsteInnhold.type === 'BarnetilleggInnhold' && <BarnOverskrift innhold={førsteInnhold} />}
            <PerioderMedTidligereVurderinger
              avklaringsbehovVurdering={avklaringsbehovVurdering}
              perioder={perioder}
              visInnhold={(innhold, { fom }) =>
                innhold.type === 'BarnetilleggInnhold' ? (
                  <BarnetilleggDetaljer innhold={innhold} fom={fom} />
                ) : (
                  <Begrunnelse innhold={innhold} />
                )
              }
            />
          </VStack>
        );
      })}
    </VStack>
  );
};
