'use client';

import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';
import { VStack } from '@navikt/ds-react';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import type { EtableringEgenVirksomhetInnhold } from 'lib/types/vilkaarsoppsummering';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { getJaNeiEllerIkkeBesvart } from 'lib/utils/form';

interface DetaljerProps {
  innhold: EtableringEgenVirksomhetInnhold;
  fom?: string | null;
}

const eierskapTekst: Record<NonNullable<EtableringEgenVirksomhetInnhold['brukerEierVirksomheten']>, string> = {
  EIER_MINST_50_PROSENT: 'Ja, bruker eier minst 50% av virksomheten',
  EIER_MINST_50_PROSENT_MED_FLER: 'Ja, bruker eier minst 50% av virksomheten sammen med andre',
  NEI: 'Nei',
};

const EtableringEgenVirksomhetDetaljer = ({ innhold, fom }: DetaljerProps) => (
  <VStack gap="space-20">
    <SpørsmålOgSvar spørsmål="Navn på virksomhet" svar={innhold.virksomhetNavn} />
    {fom && <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra" svar={formaterDatoForFrontend(fom)} />}
    <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={innhold.begrunnelse} />
    <SpørsmålOgSvar
      spørsmål="Foreligger det en næringsfaglig vurdering?"
      svar={getJaNeiEllerIkkeBesvart(innhold.foreliggerFagligVurdering)}
    />
    {innhold.jobberBrukerAktivMedVirksomheten != null && (
      <SpørsmålOgSvar
        spørsmål="Jobber bruker aktivt med å etablere virksomheten?"
        svar={getJaNeiEllerIkkeBesvart(innhold.jobberBrukerAktivMedVirksomheten)}
      />
    )}
    {innhold.virksomhetErNy != null && (
      <SpørsmålOgSvar spørsmål="Er virksomheten ny?" svar={getJaNeiEllerIkkeBesvart(innhold.virksomhetErNy)} />
    )}
    {innhold.brukerEierVirksomheten != null && (
      <SpørsmålOgSvar spørsmål="Eier brukeren virksomheten?" svar={eierskapTekst[innhold.brukerEierVirksomheten]} />
    )}
    {innhold.kanFøreTilSelvforsørget != null && (
      <SpørsmålOgSvar
        spørsmål="Antas det at etablering av virksomheten vil føre til at bruker blir selvforsørget?"
        svar={getJaNeiEllerIkkeBesvart(innhold.kanFøreTilSelvforsørget)}
      />
    )}
    {innhold.fase != null && <SpørsmålOgSvar spørsmål="Hvilken fase er virksomheten i?" svar={innhold.fase} />}
    {innhold.fase === 'OPPSTART' && innhold.erRegistrertINødvendigeOffentligeRegister != null && (
      <SpørsmålOgSvar
        spørsmål="Er det dokumentert at virksomheten er registrert i de nødvendige offentlige registrene"
        svar={getJaNeiEllerIkkeBesvart(innhold.erRegistrertINødvendigeOffentligeRegister)}
      />
    )}
  </VStack>
);

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const EtableringEgenVirksomhetOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'EtableringEgenVirksomhetInnhold' ? (
        <EtableringEgenVirksomhetDetaljer innhold={periode.innhold} fom={periode.fom} />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'EtableringEgenVirksomhetInnhold' ? (
              <EtableringEgenVirksomhetDetaljer innhold={tidligere.innhold} fom={tidligere.fom} />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
