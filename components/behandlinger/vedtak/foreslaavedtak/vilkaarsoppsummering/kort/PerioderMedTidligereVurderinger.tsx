'use client';

import { VStack } from '@navikt/ds-react';
import { parseISO } from 'date-fns';
import type { ReactNode } from 'react';
import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { TidligereVurderingKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderingKort';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import type { AvklaringsbehovVurdering, PeriodeVurdering } from 'lib/types/vilkaarsoppsummering';

type Periode = PeriodeVurdering;
type TidligereVurderingData = Periode['tidligereVurderinger'][number];

type VisningMeta = Pick<Periode, 'fom' | 'tom' | 'status'>;

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
  /** Periodene som hører sammen, for eksempel for ett barn eller ett opphold. */
  perioder: Periode[];
  /** Innholdet i en periode eller tidligere vurdering. */
  visInnhold: (innhold: Periode['innhold'], meta: VisningMeta) => ReactNode;
}

const førsteNyePeriodeFraDato = (perioder: Periode[]): Date | null => {
  const datoer = perioder
    .filter((periode) => periode.vurdertIDenneBehandlingen && periode.fom)
    .map((periode) => periode.fom as string);
  return datoer.length > 0 ? parseISO(datoer.toSorted((a, b) => a.localeCompare(b))[0]) : null;
};

const vurderingNøkkel = (vurdering: Periode | TidligereVurderingData): string =>
  JSON.stringify([vurdering.fom, vurdering.tom, vurdering.status, vurdering.vurdertAv, vurdering.innhold]);

/**
 * Backend kobler tidligere vurderinger til hver ny periode ved overlapp, så samme tidligere vurdering kan komme flere
 * ganger. Samler dem én gang og sorterer eldst først.
 */
const unikeTidligereVurderinger = (perioder: Periode[]): TidligereVurderingData[] => {
  const unike = new Map<string, TidligereVurderingData>();
  for (const tidligere of perioder.flatMap((periode) => periode.tidligereVurderinger)) {
    const nøkkel = vurderingNøkkel(tidligere);
    if (!unike.has(nøkkel)) unike.set(nøkkel, tidligere);
  }
  return [...unike.values()].sort((a, b) => (a.fom ?? '').localeCompare(b.fom ?? ''));
};

/**
 * Viser tidligere vurderinger øverst som lukkede kort med overskrevne datoer strøket, og deretter gjeldende
 * perioder med den nyeste nederst.
 */
export const PerioderMedTidligereVurderinger = ({ avklaringsbehovVurdering, perioder, visInnhold }: Props) => {
  // Uten datoer finnes det ingen perioder å sammenligne, så tidligere vurderinger vises som før per vurdering.
  if (perioder.every((periode) => !periode.fom)) {
    return (
      <VStack gap="space-8">
        {perioder.map((periode) => (
          <Vurderingsperiode
            key={vurderingNøkkel(periode)}
            avklaringsbehovVurdering={avklaringsbehovVurdering}
            periode={periode}
          >
            {visInnhold(periode.innhold, periode)}
            <TidligereVurderinger>
              {periode.tidligereVurderinger.map((tidligere) => (
                <TidligereVurdering key={vurderingNøkkel(tidligere)} vurdering={tidligere}>
                  {visInnhold(tidligere.innhold, tidligere)}
                </TidligereVurdering>
              ))}
            </TidligereVurderinger>
          </Vurderingsperiode>
        ))}
      </VStack>
    );
  }

  const tidligere = unikeTidligereVurderinger(perioder);
  const nyeFraDato = førsteNyePeriodeFraDato(perioder);
  // En uendret periode som er forkortet av en ny vurdering vises som strøket tidligere vurdering i stedet.
  const gjeldende = perioder.filter(
    (periode) => periode.vurdertIDenneBehandlingen || !tidligere.some((t) => t.fom === periode.fom)
  );

  return (
    <VStack gap="space-8">
      {tidligere.map((vurdering) => (
        <TidligereVurderingKort
          key={vurderingNøkkel(vurdering)}
          vurdering={vurdering}
          førsteNyePeriodeFraDato={nyeFraDato}
          startErUendret={perioder.some(
            (periode) => !periode.vurdertIDenneBehandlingen && periode.fom === vurdering.fom
          )}
          erSammePeriodeSomNy={perioder.some(
            (periode) =>
              periode.vurdertIDenneBehandlingen && periode.fom === vurdering.fom && periode.tom === vurdering.tom
          )}
        >
          {visInnhold(vurdering.innhold, vurdering)}
        </TidligereVurderingKort>
      ))}
      {gjeldende.map((periode) => (
        <Vurderingsperiode
          key={vurderingNøkkel(periode)}
          avklaringsbehovVurdering={avklaringsbehovVurdering}
          periode={periode}
        >
          {visInnhold(periode.innhold, periode)}
        </Vurderingsperiode>
      ))}
    </VStack>
  );
};
