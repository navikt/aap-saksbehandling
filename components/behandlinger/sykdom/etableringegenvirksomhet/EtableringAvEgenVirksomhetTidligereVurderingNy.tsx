'use client';

import { VStack } from '@navikt/ds-react';
import { EtableringEgenVirksomhetVurderingResponse } from 'lib/types/types';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerUndefined } from 'lib/utils/form';

import { EtableringEgenVirksomhetVurderingV0 } from './EtableringAvEgenVirksomhetVurderingV0';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';

interface Props {
  vurdering: EtableringEgenVirksomhetVurderingResponse;
}

export const EtableringEgenVirksomhetTidligereVurderingNy = ({ vurdering }: Props) => {
  if (vurdering.versjon === 'V0') {
    return <EtableringEgenVirksomhetVurderingV0 vurdering={vurdering} />;
  }
  return (
    <VStack gap="space-20">
      <SpørsmålOgSvar spørsmål="Navn på virksomhet" svar={vurdering.virksomhetNavn} />
      <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(vurdering.fom)} />
      <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={vurdering.begrunnelse} />
      <SpørsmålOgSvar
        spørsmål="Foreligger det en næringsfaglig vurdering?"
        svar={getJaNeiEllerUndefined(vurdering.foreliggerFagligVurdering)!}
      />
      {vurdering.jobberBrukerAktivMedVirksomheten != null && (
        <SpørsmålOgSvar
          spørsmål="Jobber bruker aktivt med å etablere virksomheten?"
          svar={getJaNeiEllerUndefined(vurdering.jobberBrukerAktivMedVirksomheten)!}
        />
      )}
      {vurdering.virksomhetErNy != null && (
        <SpørsmålOgSvar spørsmål="Er virksomheten ny?" svar={getJaNeiEllerUndefined(vurdering.virksomhetErNy)!} />
      )}
      {vurdering.brukerEierVirksomheten != null && (
        <SpørsmålOgSvar
          spørsmål="Eier brukeren virksomheten?"
          svar={getSvarEllerUndefined(vurdering.brukerEierVirksomheten)!}
        />
      )}
      {vurdering.kanFøreTilSelvforsørget != null && (
        <SpørsmålOgSvar
          spørsmål="Antas det at etablering av virksomheten vil føre til at bruker blir selvforsørget?"
          svar={getJaNeiEllerUndefined(vurdering.kanFøreTilSelvforsørget)!}
        />
      )}
      {vurdering.fase != null && <SpørsmålOgSvar spørsmål="Hvilken fase er virksomheten i?" svar={vurdering.fase} />}

      {vurdering.fase == 'OPPSTART' && vurdering.erRegistrertINødvendigeOffentligeRegister != null && (
        <SpørsmålOgSvar
          spørsmål="Er det dokumentert at virksomheten er registrert i de nødvendige offentlige registrene"
          svar={getJaNeiEllerUndefined(vurdering.erRegistrertINødvendigeOffentligeRegister)!}
        />
      )}
    </VStack>
  );
};

type EierVirksomhet = EtableringEgenVirksomhetVurderingResponse['brukerEierVirksomheten'];

function getSvarEllerUndefined(value: EierVirksomhet) {
  if (value == null || value == undefined) return undefined;
  switch (value) {
    case 'EIER_MINST_50_PROSENT':
      return 'Ja, bruker eier minst 50% av virksomheten';
    case 'EIER_MINST_50_PROSENT_MED_FLER':
      return 'Ja, bruker eier minst 50% av virksomheten sammen med andre';
    case 'NEI':
      return 'Nei';
  }
}
