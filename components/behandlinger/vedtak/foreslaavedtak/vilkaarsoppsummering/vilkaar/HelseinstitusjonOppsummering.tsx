'use client';

import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering, HelseinstitusjonInnhold } from 'lib/types/vilkaarsoppsummering';
import { BodyShort, Box, HStack, Label, VStack } from '@navikt/ds-react';
import { Buildings3Icon } from '@navikt/aksel-icons';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formatDatoMedMånedsnavn, formaterDatoForFrontend, uendeligSluttString } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';
import { storForbokstavIHvertOrd } from 'lib/utils/string';

interface DetaljerProps {
  innhold: HelseinstitusjonInnhold;
  fom?: string | null;
  erReduksjon: boolean;
}

/** Oppholdet vurderingen gjelder for, vist som i institusjonsopphold-steget. */
const OppholdInfo = ({ opphold }: { opphold: NonNullable<HelseinstitusjonInnhold['opphold']> }) => (
  <Box background="neutral-soft" padding="space-12" borderRadius="12">
    <HStack gap="space-16" align="center">
      <Buildings3Icon fontSize="1.5rem" aria-hidden />
      <div>
        <Label size="medium">
          Vurder perioden {formatDatoMedMånedsnavn(opphold.oppholdFra)} -{' '}
          {opphold.avsluttetDato !== uendeligSluttString ? formatDatoMedMånedsnavn(opphold.avsluttetDato) : 'Pågående'}
        </Label>
        {opphold.delperioder.length === 1 && (
          <BodyShort textColor="subtle">{storForbokstavIHvertOrd(opphold.delperioder[0].institusjonsnavn)}</BodyShort>
        )}
        {opphold.delperioder.length > 1 &&
          opphold.delperioder.map((delperiode) => (
            <BodyShort
              key={`${delperiode.institusjonsnavn}|${delperiode.fom}|${delperiode.tom}`}
              size="small"
              textColor="subtle"
            >
              {storForbokstavIHvertOrd(delperiode.institusjonsnavn)}: {formatDatoMedMånedsnavn(delperiode.fom)} –{' '}
              {formatDatoMedMånedsnavn(delperiode.tom)}
            </BodyShort>
          ))}
      </div>
    </HStack>
  </Box>
);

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
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

type Periode = AvklaringsbehovVurdering['vurderinger'][number];

const oppholdNøkkel = ({ innhold }: Periode): string => {
  if (innhold.type !== 'HelseinstitusjonInnhold' || !innhold.opphold) return '';
  const { oppholdFra, delperioder } = innhold.opphold;
  return `${oppholdFra}|${delperioder.map((delperiode) => delperiode.institusjonsnavn).join('|')}`;
};

/** Samler periodene per opphold under én overskrift med institusjon og oppholdsdato. */
export const HelseinstitusjonOppsummering = ({ avklaringsbehovVurdering }: Props) => {
  const perOpphold = new Map<string, Periode[]>();
  for (const periode of avklaringsbehovVurdering.vurderinger) {
    const nøkkel = oppholdNøkkel(periode);
    perOpphold.set(nøkkel, [...(perOpphold.get(nøkkel) ?? []), periode]);
  }

  return (
    <VStack gap="space-16">
      {[...perOpphold].map(([nøkkel, perioder]) => {
        const førsteInnhold = perioder[0].innhold;
        return (
          <VStack key={nøkkel} gap="space-8">
            {førsteInnhold.type === 'HelseinstitusjonInnhold' && førsteInnhold.opphold && (
              <OppholdInfo opphold={førsteInnhold.opphold} />
            )}
            <PerioderMedTidligereVurderinger
              avklaringsbehovVurdering={avklaringsbehovVurdering}
              perioder={perioder}
              visInnhold={(innhold, { fom, status }) =>
                innhold.type === 'HelseinstitusjonInnhold' ? (
                  <HelseinstitusjonDetaljer innhold={innhold} fom={fom} erReduksjon={status === 'REDUKSJON'} />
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
