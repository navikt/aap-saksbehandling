'use client';

import { BodyShort, Label, VStack } from '@navikt/ds-react';
import { Dato } from 'lib/types/Dato';
import { EtableringEgenVirksomhetVurderingResponse } from 'lib/types/types';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerUndefined } from 'lib/utils/form';

import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';

interface Props {
  vurdering: EtableringEgenVirksomhetVurderingResponse;
}

type Perioder = EtableringEgenVirksomhetVurderingResponse['utviklingsPeriode'];

const PeriodeListe = ({ label, perioder }: { label: string; perioder: Perioder }) =>
  (perioder ?? []).map((periode) => (
    <VStack key={`${label}-${periode.fom}`}>
      <Label size={'small'}>{label}</Label>
      <BodyShort size={'small'}>
        {`${new Dato(periode.fom).formaterForFrontend()} - ${new Dato(periode.tom).formaterForFrontend()}`}
      </BodyShort>
    </VStack>
  ));

export const EtableringEgenVirksomhetVurderingV0 = ({ vurdering }: Props) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Navn på virksomhet" svar={vurdering.virksomhetNavn} />
    <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(vurdering.fom)} />
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={vurdering.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Foreligger det en næringsfaglig vurdering?"
      svar={getJaNeiEllerUndefined(vurdering.foreliggerFagligVurdering)!}
    />
    {vurdering.virksomhetErNy != null && (
      <SpørsmålOgSvar spørsmål="Er virksomheten ny?" svar={getJaNeiEllerUndefined(vurdering.virksomhetErNy)!} />
    )}
    {vurdering.brukerEierVirksomheten != null && (
      <SpørsmålOgSvar spørsmål="Eier brukeren virksomheten?" svar={vurdering.brukerEierVirksomheten} />
    )}
    {vurdering.kanFøreTilSelvforsørget != null && (
      <SpørsmålOgSvar
        spørsmål="Antas det at etablering av virksomheten vil føre til at bruker blir selvforsørget?"
        svar={getJaNeiEllerUndefined(vurdering.kanFøreTilSelvforsørget)!}
      />
    )}
    <PeriodeListe label="Utviklingsperiode" perioder={vurdering.utviklingsPeriode} />
    <PeriodeListe label="Oppstartsperiode" perioder={vurdering.oppstartsPeriode} />
  </VStack>
);
