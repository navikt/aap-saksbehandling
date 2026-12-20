import { subDays } from 'date-fns';
import { Dato } from 'lib/types/Dato';
import { EtableringEgenVirksomhetGrunnlagResponse, EtableringEgenVirksomhetLøsningDto, Periode } from 'lib/types/types';
import { summerPerioderVarighetIArbeidsdager } from 'lib/utils/date';
import { getJaNeiEllerUndefined, getTrueFalseEllerUndefined, JaEllerNei } from 'lib/utils/form';
import { hentPerioderSomTrengerVurdering } from 'lib/utils/periodisering';

import { EtableringAvEgenVirksomhetForm, EtableringAvEgenVirksomhetVurderingForm } from './EtableringAvEgenVirksomhet';

export function getDefaultValuesFromGrunnlag(
  grunnlag: EtableringEgenVirksomhetGrunnlagResponse,
  innsendingVersjon: EtableringEgenVirksomhetLøsningDto['versjon'] = 'V1'
): EtableringAvEgenVirksomhetForm {
  const virksomhetNavn =
    grunnlag.nyeVurderinger.find((vurdering) => vurdering.virksomhetNavn)?.virksomhetNavn ||
    grunnlag.sisteVedtatteVurderinger.find((vurdering) => vurdering.virksomhetNavn)?.virksomhetNavn ||
    '';

  if (grunnlag.behøverVurderinger.length > 0) {
    return {
      ...hentPerioderSomTrengerVurdering(grunnlag, tomEtableringAvEgenVirksomhetVurdering),
      virksomhetNavn,
    };
  }

  // Vi har allerede data lagret, vis enten de som er lagret i grunnlaget her eller tom liste
  return {
    virksomhetNavn,
    vurderinger: grunnlag.nyeVurderinger.map((vurdering) => ({
      opprinneligVersjon: vurdering.versjon,
      fraDato: new Dato(vurdering.fom).formaterForFrontend(),
      begrunnelse: vurdering.begrunnelse,
      erVirksomhetenNy: getJaNeiEllerUndefined(vurdering.virksomhetErNy),
      foreliggerEnNæringsfagligVurdering: getJaNeiEllerUndefined(vurdering.foreliggerFagligVurdering),
      eierBrukerVirksomheten: vurdering.brukerEierVirksomheten,
      antasDetAtEtableringenFørerTilSelvforsørgelse: getJaNeiEllerUndefined(vurdering.kanFøreTilSelvforsørget),
      jobberBrukerAktivMedVirksomheten: getJaNeiEllerUndefined(vurdering.jobberBrukerAktivMedVirksomheten),
      erNyVurdering: false,
      behøverVurdering: false,
      fase: vurdering.fase ?? undefined,
      erRegistrertINødvendigeOffentligeRegister: getJaNeiEllerUndefined(
        vurdering.erRegistrertINødvendigeOffentligeRegister
      ),
      ...(innsendingVersjon === 'V0' && {
        utviklingsperioder: formaterPerioderForFrontend(vurdering.utviklingsPeriode),
        oppstartsperioder: formaterPerioderForFrontend(vurdering.oppstartsPeriode),
      }),
    })),
  };
}

export function getDefaultValuesFromMellomlagring(
  data: string,
  grunnlag: EtableringAvEgenVirksomhetForm
): EtableringAvEgenVirksomhetForm {
  const utkast: Partial<EtableringAvEgenVirksomhetForm> = JSON.parse(data);
  return {
    virksomhetNavn: utkast.virksomhetNavn?.trim() ? utkast.virksomhetNavn : grunnlag.virksomhetNavn,
    vurderinger: utkast.vurderinger ?? [],
  };
}

export function mapEtableringEgenVirksomhetVurderingTilDto(
  vurdering: EtableringAvEgenVirksomhetVurderingForm,
  virksomhetNavn: string,
  tilDato: string | undefined,
  versjon: EtableringEgenVirksomhetLøsningDto['versjon']
): EtableringEgenVirksomhetLøsningDto {
  const felles = {
    fom: new Dato(vurdering.fraDato).formaterForBackend(),
    tom: tilDato ? new Dato(subDays(new Dato(tilDato).dato, 1)).formaterForBackend() : null,
    begrunnelse: vurdering.begrunnelse,
    versjon,
    virksomhetNavn,
  };
  if (versjon === 'V0') {
    return {
      ...felles,
      virksomhetErNy: vurdering.erVirksomhetenNy === JaEllerNei.Ja,
      brukerEierVirksomheten: vurdering.eierBrukerVirksomheten ?? null,
      foreliggerFagligVurdering: vurdering.foreliggerEnNæringsfagligVurdering === JaEllerNei.Ja,
      kanFøreTilSelvforsørget: getTrueFalseEllerUndefined(vurdering.antasDetAtEtableringenFørerTilSelvforsørgelse),
      utviklingsPerioder: formaterPerioderForBackend(vurdering.utviklingsperioder),
      oppstartsPerioder: formaterPerioderForBackend(vurdering.oppstartsperioder),
    };
  }

  const svar = getRelevanteSvar(vurdering);
  return {
    ...felles,
    virksomhetErNy: getTrueFalseEllerUndefined(svar.erVirksomhetenNy),
    brukerEierVirksomheten: svar.eierBrukerVirksomheten ?? null,
    foreliggerFagligVurdering: svar.foreliggerEnNæringsfagligVurdering === JaEllerNei.Ja,
    kanFøreTilSelvforsørget: getTrueFalseEllerUndefined(svar.antasDetAtEtableringenFørerTilSelvforsørgelse),
    fase: svar.fase ?? null,
    erRegistrertINødvendigeOffentligeRegister: getTrueFalseEllerUndefined(
      svar.erRegistrertINødvendigeOffentligeRegister
    ),
    jobberBrukerAktivMedVirksomheten: getTrueFalseEllerUndefined(svar.jobberBrukerAktivMedVirksomheten),
  };
}

function formaterPerioderForFrontend(perioder?: Periode[] | null) {
  return (perioder ?? []).map(({ fom, tom }) => ({
    fom: new Dato(fom).formaterForFrontend(),
    tom: tom ? new Dato(tom).formaterForFrontend() : '',
  }));
}

function formaterPerioderForBackend(perioder?: Periode[]) {
  return (perioder ?? []).map(({ fom, tom }) => ({
    fom: new Dato(fom).formaterForBackend(),
    tom: new Dato(tom).formaterForBackend(),
  }));
}

export function tomEtableringAvEgenVirksomhetVurdering(): EtableringAvEgenVirksomhetVurderingForm {
  return {
    antasDetAtEtableringenFørerTilSelvforsørgelse: undefined,
    begrunnelse: '',
    eierBrukerVirksomheten: undefined,
    erVirksomhetenNy: undefined,
    foreliggerEnNæringsfagligVurdering: undefined,
    fraDato: '',
    fase: undefined,
    erRegistrertINødvendigeOffentligeRegister: undefined,
    erNyVurdering: true,
    behøverVurdering: false,
    jobberBrukerAktivMedVirksomheten: undefined,
  };
}

export function getRelevanteSvar(vurdering?: EtableringAvEgenVirksomhetVurderingForm) {
  const jobberBrukerAktivMedVirksomheten = vurdering?.jobberBrukerAktivMedVirksomheten;
  const foreliggerEnNæringsfagligVurdering =
    jobberBrukerAktivMedVirksomheten === JaEllerNei.Ja ? vurdering?.foreliggerEnNæringsfagligVurdering : undefined;
  const erVirksomhetenNy =
    foreliggerEnNæringsfagligVurdering === JaEllerNei.Ja ? vurdering?.erVirksomhetenNy : undefined;
  const eierBrukerVirksomheten = erVirksomhetenNy === JaEllerNei.Ja ? vurdering?.eierBrukerVirksomheten : undefined;
  const eierVirksomheten =
    eierBrukerVirksomheten === 'EIER_MINST_50_PROSENT' || eierBrukerVirksomheten === 'EIER_MINST_50_PROSENT_MED_FLER';
  const antasDetAtEtableringenFørerTilSelvforsørgelse = eierVirksomheten
    ? vurdering?.antasDetAtEtableringenFørerTilSelvforsørgelse
    : undefined;
  const fase = antasDetAtEtableringenFørerTilSelvforsørgelse === JaEllerNei.Ja ? vurdering?.fase : undefined;
  const erRegistrertINødvendigeOffentligeRegister =
    fase === 'OPPSTART' ? vurdering?.erRegistrertINødvendigeOffentligeRegister : undefined;
  return {
    jobberBrukerAktivMedVirksomheten,
    foreliggerEnNæringsfagligVurdering,
    erVirksomhetenNy,
    eierBrukerVirksomheten,
    eierVirksomheten,
    antasDetAtEtableringenFørerTilSelvforsørgelse,
    fase,
    erRegistrertINødvendigeOffentligeRegister,
  };
}

export function nyVurderingErOppfylt(vurdering?: EtableringAvEgenVirksomhetVurderingForm): boolean | undefined {
  const svar = getRelevanteSvar(vurdering);
  if (
    svar.jobberBrukerAktivMedVirksomheten === JaEllerNei.Nei ||
    svar.foreliggerEnNæringsfagligVurdering === JaEllerNei.Nei ||
    svar.erVirksomhetenNy === JaEllerNei.Nei ||
    svar.eierBrukerVirksomheten === 'NEI' ||
    svar.antasDetAtEtableringenFørerTilSelvforsørgelse === JaEllerNei.Nei ||
    svar.erRegistrertINødvendigeOffentligeRegister === JaEllerNei.Nei
  ) {
    return false;
  }

  if (
    svar.fase === 'UTVIKLING' ||
    (svar.fase === 'OPPSTART' && svar.erRegistrertINødvendigeOffentligeRegister === JaEllerNei.Ja)
  ) {
    return true;
  }
}

export function vurderingV0ErOppfylt(vurdering?: EtableringAvEgenVirksomhetVurderingForm): boolean | undefined {
  if (!vurdering) return undefined;
  if (
    vurdering.foreliggerEnNæringsfagligVurdering === JaEllerNei.Nei ||
    vurdering.erVirksomhetenNy === JaEllerNei.Nei ||
    vurdering.eierBrukerVirksomheten === 'NEI' ||
    vurdering.antasDetAtEtableringenFørerTilSelvforsørgelse === JaEllerNei.Nei
  ) {
    return false;
  }
  if (
    vurdering.foreliggerEnNæringsfagligVurdering === JaEllerNei.Ja &&
    vurdering.erVirksomhetenNy === JaEllerNei.Ja &&
    (vurdering.eierBrukerVirksomheten === 'EIER_MINST_50_PROSENT' ||
      vurdering.eierBrukerVirksomheten === 'EIER_MINST_50_PROSENT_MED_FLER') &&
    vurdering.antasDetAtEtableringenFørerTilSelvforsørgelse === JaEllerNei.Ja
  ) {
    return true;
  }
}

export function validerEtableringsplanV0(vurderinger: EtableringAvEgenVirksomhetVurderingForm[]): string | undefined {
  if (
    vurderinger.some(
      (vurdering) =>
        vurderingV0ErOppfylt(vurdering) && !vurdering.utviklingsperioder?.length && !vurdering.oppstartsperioder?.length
    )
  ) {
    return 'Det må være minst en periode lagt i oppstartperiode eller utviklingsperiode.';
  }

  const utviklingsdager = summerPerioderVarighetIArbeidsdager(
    vurderinger.flatMap((vurdering) => vurdering.utviklingsperioder ?? [])
  );
  if (utviklingsdager > 131) {
    return `Utviklingsfase kan ikke være lengre enn 6 mnd. Du legger til ${utviklingsdager} arbeidsdager. Maks antall dager totalt er 131.`;
  }

  const oppstartsdager = summerPerioderVarighetIArbeidsdager(
    vurderinger.flatMap((vurdering) => vurdering.oppstartsperioder ?? [])
  );
  if (oppstartsdager > 66) {
    return `Oppstartsfase kan ikke være lengre enn 3 mnd. Du legger til ${oppstartsdager} arbeidsdager. Maks antall dager totalt er 66.`;
  }
}
