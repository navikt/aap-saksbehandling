import { Avslag11_27Grunnlag } from 'lib/types/types';
import { formaterDatoForFrontend } from 'lib/utils/date';

type Krav = Avslag11_27Grunnlag['krav'][number];

/**
 * Speiler A1–A2 i KravValidering i behandlingsflyt. Backend er fasit. Saken kan ha høyst ett krav uten avslag etter
 * § 11-27, og det må være kravet med senest søknadsdato.
 *
 * Et krav har avslag hvis vurderingen som sendes inn avslår det. Sendes det ingen vurdering for kravet, gjelder
 * den vedtatte vurderingen fra før, som i backend.
 *
 * @param sendteVurderinger referanse til kravene saksbehandler sender inn en vurdering for, med om de avslås
 */
export function finnKravSomMåAvslås(
  grunnlag: Pick<Avslag11_27Grunnlag, 'krav' | 'vedtatteVurdering'>,
  sendteVurderinger: ReadonlyMap<string, boolean>
): Krav[] {
  const sortert = [...grunnlag.krav].sort((a, b) => a.søknadsdato.localeCompare(b.søknadsdato));
  const sisteKrav = sortert.at(-1);
  if (!sisteKrav) return [];

  const harAvslag = (krav: Krav) =>
    sendteVurderinger.get(krav.referanse) ??
    (grunnlag.vedtatteVurdering ?? []).some((v) => v.referanse === krav.referanse && v.skalAvslås1127);

  return sortert.filter((krav) => krav.referanse !== sisteKrav.referanse && !harAvslag(krav));
}

export function formaterKravSomMåAvslås(krav: Krav[]): string {
  const datoer = krav.map((k) => formaterDatoForFrontend(k.søknadsdato));
  return datoer.length > 1 ? `${datoer.slice(0, -1).join(', ')} og ${datoer.at(-1)}` : (datoer[0] ?? '');
}

export function lagFeilmeldingKravSomMåAvslås(krav: Krav[]): string {
  return (
    'Saken kan bare ha ett krav uten avslag etter § 11-27, og det må være kravet med senest søknadsdato. ' +
    `Krav med søknadsdato ${formaterKravSomMåAvslås(krav)} må avslås etter § 11-27.`
  );
}
