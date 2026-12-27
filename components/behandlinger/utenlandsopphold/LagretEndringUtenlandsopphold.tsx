'use client';

import { BodyShort, Heading, VStack } from '@navikt/ds-react';
import { SøknadOmUtenlandsoppholdGrunnlag } from 'lib/types/types';

import { DagerGodkjentPerKalenderår } from 'components/behandlinger/utenlandsopphold/DagerGodkjentPerKalenderår';
import {
  erSammeOpphold,
  tilOppholdId,
  tilPeriodeFraBackend,
  vedtatteOppholdSortert,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { VedtatteUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VedtatteUtenlandsopphold';

type Props = {
  grunnlag: SøknadOmUtenlandsoppholdGrunnlag;
};

/**
 * Viser en løst endring av vedtatte opphold. Backend lagrer en endring som sletting av det vedtatte oppholdet og et nytt
 * opphold, uten kobling mellom dem. Derfor vises slettede og nye opphold hver for seg.
 */
export const LagretEndringUtenlandsopphold = ({ grunnlag }: Props) => {
  const slettede = vedtatteOppholdSortert(grunnlag.slettedeGodkjente, grunnlag.slettedeUnderkjente);
  const nye = vedtatteOppholdSortert(grunnlag.nyeGodkjente, grunnlag.nyeUnderkjente);

  const erSlettet = (opphold: { land: string; fom: string; tom: string }) =>
    slettede.some((slettet) => erSammeOpphold(tilOppholdId(slettet), { godkjent: true, ...opphold }));
  const godkjenteEtterEndring = [
    ...grunnlag.vedtatteGodkjente.filter((opphold) => !erSlettet(opphold)),
    ...grunnlag.nyeGodkjente,
  ].map(tilPeriodeFraBackend);
  const endredePerioder = [...slettede, ...nye].map(({ opphold }) => tilPeriodeFraBackend(opphold));

  return (
    <VStack gap="space-24">
      <BodyShort>Årsak: Endring av eksisterende opphold</BodyShort>
      <VStack gap="space-8">
        <Heading level="3" size="xsmall">
          Slettede opphold
        </Heading>
        {slettede.length > 0 ? (
          <VedtatteUtenlandsopphold rader={slettede} />
        ) : (
          <BodyShort size="small">Ingen opphold er slettet.</BodyShort>
        )}
      </VStack>
      <VStack gap="space-8">
        <Heading level="3" size="xsmall">
          Nye opphold
        </Heading>
        {nye.length > 0 ? (
          <VedtatteUtenlandsopphold rader={nye} />
        ) : (
          <BodyShort size="small">Ingen nye opphold er registrert.</BodyShort>
        )}
      </VStack>
      <DagerGodkjentPerKalenderår godkjentePerioder={godkjenteEtterEndring} nyePerioder={endredePerioder} />
    </VStack>
  );
};
