import { VurderingStatus } from 'components/periodisering/VurderingStatusTag';
import { JaEllerNei } from 'lib/postmottakForm';

interface VilkarSvar {
  erIArbeid?: JaEllerNei;
  erNærVedÅØkeArbeidsevnen?: JaEllerNei;
  erNærVedÅKommeIArbeid?: JaEllerNei;
  deltarPåOpplæringstiltak?: JaEllerNei;
}

/**
 * «Er brukeren i arbeid?» styrer bare hvilket arbeidsspørsmål som gjelder. Svaret på det skjulte
 * spørsmålet blir liggende i skjemaet og skal ikke telle med.
 */
export function utledVilkarStatus({
  erIArbeid,
  erNærVedÅØkeArbeidsevnen,
  erNærVedÅKommeIArbeid,
  deltarPåOpplæringstiltak,
}: VilkarSvar): VurderingStatus.Oppfylt | VurderingStatus.IkkeOppfylt | undefined {
  const arbeidssvar =
    erIArbeid === JaEllerNei.Ja
      ? erNærVedÅØkeArbeidsevnen
      : erIArbeid === JaEllerNei.Nei
        ? erNærVedÅKommeIArbeid
        : undefined;

  if (arbeidssvar === JaEllerNei.Ja || deltarPåOpplæringstiltak === JaEllerNei.Ja) return VurderingStatus.Oppfylt;
  if (arbeidssvar === JaEllerNei.Nei && deltarPåOpplæringstiltak === JaEllerNei.Nei) return VurderingStatus.IkkeOppfylt;
  return undefined;
}
