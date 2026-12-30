'use client';

import { VedtakslengdeBeslutningOppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/VedtakslengdeBeslutningOppsummering';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, VedtakslengdeInnhold } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { årsakOversettelse } from 'components/behandlinger/vedtakslengde/årsakalternativer';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterDatoForFrontend, formaterPeriode } from 'lib/utils/date';

interface DetaljerProps {
  innhold: VedtakslengdeInnhold;
  fom?: string | null;
  tom?: string | null;
}

const VedtakslengdeDetaljer = ({ innhold, fom, tom }: DetaljerProps) => {
  const årsaker = innhold.årsaker.filter((årsak) => årsak !== 'AUTOMATISK');
  return (
    <VStack gap="space-20">
      {fom && <SpørsmålOgSvar spørsmål="Periode" svar={formaterPeriode(fom, tom)} />}
      {innhold.vurdertManuelt && <SpørsmålOgSvar spørsmål="Ønsket endring" svar="Forleng vedtak" />}
      <SpørsmålOgSvar
        spørsmål="Sett ny sluttdato for vedtaksperiode"
        svar={formaterDatoForFrontend(innhold.sluttdato)}
      />
      {innhold.begrunnelse && (
        <SpørsmålOgSvar spørsmål="Begrunnelse for endring av vedtakslengde" svar={innhold.begrunnelse} />
      )}
      {årsaker.length > 0 && (
        <SpørsmålOgSvar
          spørsmål="Årsak til vedtaksperiode"
          svar={årsaker.map((årsak) => årsakOversettelse[årsak]).join(', ')}
        />
      )}
    </VStack>
  );
};

interface Props {
  avklaringsbehovVurdering: AvklaringsbehovVurdering;
}

/**
 * Vedtakslengder avløser hverandre uten overlapp, så backend kobler dem ikke som tidligere vurderinger. Som i steget
 * vises vedtaksperioder fra tidligere behandlinger derfor som tidligere vurderinger over de nye.
 */
const medTidligereVedtaksperioder = (perioder: AvklaringsbehovVurdering['vurderinger']) => {
  const nye = perioder.filter((periode) => periode.vurdertIDenneBehandlingen);
  if (nye.length === 0) return perioder;
  const tidligere = perioder
    .filter((periode) => !periode.vurdertIDenneBehandlingen)
    .map(({ fom, tom, status, innhold, vurdertAv }) => ({ fom, tom, status, innhold, vurdertAv }));
  return nye.map((periode) => ({ ...periode, tidligereVurderinger: [...tidligere, ...periode.tidligereVurderinger] }));
};

export const VedtakslengdeOppsummering = ({ avklaringsbehovVurdering }: Props) => {
  // Backend fyller bare ut endring når toggelen VedtakslengdeBeslutninger er på
  const harBeslutninger = avklaringsbehovVurdering.vurderinger.some(
    ({ innhold }) => innhold.type === 'VedtakslengdeInnhold' && innhold.endring != null
  );

  if (harBeslutninger) {
    return <VedtakslengdeBeslutningOppsummering avklaringsbehovVurdering={avklaringsbehovVurdering} />;
  }

  return (
    <PerioderMedTidligereVurderinger
      avklaringsbehovVurdering={avklaringsbehovVurdering}
      perioder={medTidligereVedtaksperioder(avklaringsbehovVurdering.vurderinger)}
      visInnhold={(innhold, meta) =>
        innhold.type === 'VedtakslengdeInnhold' ? (
          <VedtakslengdeDetaljer innhold={innhold} fom={meta.fom} tom={meta.tom} />
        ) : (
          <Begrunnelse innhold={innhold} />
        )
      }
    />
  );
};
