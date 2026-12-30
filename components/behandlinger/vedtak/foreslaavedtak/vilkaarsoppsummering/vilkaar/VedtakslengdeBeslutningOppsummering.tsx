'use client';

import { BodyShort, Detail, HStack, Tag, VStack } from '@navikt/ds-react';
import { ChevronDownIcon, ChevronUpIcon, ClockDashedIcon } from '@navikt/aksel-icons';
import { useId, useState } from 'react';

import { utledVurdertAvTekst } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import styles from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering.module.css';
import { vedtakslengdeOverskrift } from 'components/behandlinger/vedtakslengde/vedtakslengdeTekst';
import { årsakOversettelse } from 'components/behandlinger/vedtakslengde/årsakalternativer';
import { VurderingStatus, VurderingStatusTag } from 'components/periodisering/VurderingStatusTag';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { VurdertAvAnsatt } from 'lib/types/types';
import type { AvklaringsbehovVurdering, VedtakslengdeInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';

interface Beslutning {
  innhold: VedtakslengdeInnhold;
  vurdertAv?: VurdertAvAnsatt | null;
  erNy: boolean;
}

/** Tidligere behandlinger først, sortert etter sluttdato. Vurderingen i denne behandlingen står sist. */
const hentBeslutninger = (vurderinger: AvklaringsbehovVurdering['vurderinger']): Beslutning[] => {
  const alle = vurderinger.flatMap((vurdering) => [
    { ...vurdering, erNy: vurdering.vurdertIDenneBehandlingen },
    ...vurdering.tidligereVurderinger.map((tidligere) => ({ ...tidligere, erNy: false })),
  ]);

  return alle
    .flatMap(({ innhold, vurdertAv, erNy }) =>
      innhold.type === 'VedtakslengdeInnhold' ? [{ innhold, vurdertAv, erNy }] : []
    )
    .toSorted((a, b) => Number(a.erNy) - Number(b.erNy) || a.innhold.sluttdato.localeCompare(b.innhold.sluttdato));
};

const BeslutningKort = ({ innhold, vurdertAv, erNy }: Beslutning) => {
  const [åpen, setÅpen] = useState(false);
  const innholdId = useId();
  const årsaker = innhold.årsaker.filter((årsak) => årsak !== 'AUTOMATISK');

  return (
    <VStack className={styles.periodekort}>
      <button
        className={styles.periodekortKnapp}
        type="button"
        aria-expanded={åpen}
        aria-controls={innholdId}
        onClick={() => setÅpen(!åpen)}
      >
        <HStack justify="space-between" align="center" wrap={false} gap="space-4">
          <HStack justify="space-between" align="center" flexGrow="1" padding="space-8" gap="space-8">
            <HStack gap="space-8" align="center">
              {!erNy && <ClockDashedIcon title="Tidligere vurdering" fontSize="1.25rem" />}
              <BodyShort size="small">
                {/* endring mangler bare når toggelen er av, og da brukes ikke denne visningen */}
                {vedtakslengdeOverskrift(innhold.endring ?? 'FØRSTE', innhold.sluttdato)}
              </BodyShort>
            </HStack>
            <HStack gap="space-8">
              {erNy && <Tag size="xsmall">Ny</Tag>}
              <VurderingStatusTag
                status={
                  innhold.vurdertManuelt
                    ? VurderingStatus.VedtaksperiodeManueltSatt
                    : VurderingStatus.VedtaksperiodeAutomatisk
                }
              />
            </HStack>
          </HStack>
          {åpen ? <ChevronUpIcon aria-hidden /> : <ChevronDownIcon aria-hidden />}
        </HStack>
      </button>
      {åpen && (
        <VStack id={innholdId} className={styles.periodekortInnhold} gap="space-20">
          {innhold.vurdertManuelt && (
            <SpørsmålOgSvar
              spørsmål="Ønsket endring"
              svar={innhold.endring === 'BEHOLDT' ? 'Behold sluttdato' : 'Forleng vedtak'}
            />
          )}
          {innhold.forrigeSluttdato && (
            <SpørsmålOgSvar spørsmål="Tidligere sluttdato" svar={formaterDatoForFrontend(innhold.forrigeSluttdato)} />
          )}
          <SpørsmålOgSvar spørsmål="Sluttdato" svar={formaterDatoForFrontend(innhold.sluttdato)} />
          {innhold.begrunnelse && (
            <SpørsmålOgSvar spørsmål="Begrunnelse for endring av vedtakslengde" svar={innhold.begrunnelse} />
          )}
          {årsaker.length > 0 && (
            <SpørsmålOgSvar
              spørsmål="Årsak til vedtaksperiode"
              svar={årsaker.map((årsak) => årsakOversettelse[årsak]).join(', ')}
            />
          )}
          {vurdertAv && (
            <VStack align="end">
              <Detail>{utledVurdertAvTekst(vurdertAv)}</Detail>
            </VStack>
          )}
        </VStack>
      )}
    </VStack>
  );
};

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

export const VedtakslengdeBeslutningOppsummering = ({ avklaringsbehovVurdering }: Props) => (
  <VStack gap="space-8">
    {hentBeslutninger(avklaringsbehovVurdering.vurderinger).map((beslutning, index) => (
      <BeslutningKort key={index} {...beslutning} />
    ))}
  </VStack>
);
