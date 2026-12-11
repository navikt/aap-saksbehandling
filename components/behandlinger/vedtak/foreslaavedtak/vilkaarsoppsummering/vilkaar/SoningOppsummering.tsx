'use client';

import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import { PerioderMedTidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/PerioderMedTidligereVurderinger';
import type { AvklaringsbehovVurdering, SoningInnhold } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaEllerNei } from 'lib/utils/form';

interface DetaljerProps {
  innhold: SoningInnhold;
  fom?: string | null;
}

const SoningDetaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar
      spørsmål="Vurder om brukeren soner i frihet eller jobber for en arbeidsgiver utenfor anstalten, og dermed har rett til AAP under soning"
      svar={innhold.begrunnelse}
    />
    <SpørsmålOgSvar spørsmål="Skal ytelsen stoppes på grunn av soning?" svar={getJaEllerNei(innhold.skalOpphøre)} />
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const SoningOppsummering = ({ kort }: Props) => (
  <PerioderMedTidligereVurderinger
    kort={kort}
    perioder={kort.vurderinger}
    visInnhold={(innhold, meta) =>
      innhold.type === 'SoningInnhold' ? (
        <SoningDetaljer innhold={innhold} fom={meta.fom} />
      ) : (
        <Begrunnelse innhold={innhold} />
      )
    }
  />
);
