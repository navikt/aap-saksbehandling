import { AvklaringsbehovKode, FatteVedtakGrunnlag, LøsAvklaringsbehovPåBehandling } from 'lib/types/types';
import { Behovstype, getJaNeiEllerUndefined, getTrueFalseEllerUndefined, JaEllerNei } from 'lib/utils/form';
import { BeslutterFormFields } from 'components/behandlinger/vedtak/beslutter/Beslutter';

export function mapGrunnlagTilFormFields(grunnlag: FatteVedtakGrunnlag): BeslutterFormFields {
  return {
    totrinnsvurderinger: grunnlag.vurderinger.map((vurdering) => ({
      definisjon: vurdering.definisjon,
      godkjent: getJaNeiEllerUndefined(vurdering.godkjent),
      begrunnelse: vurdering.begrunnelse ?? '',
      grunner: vurdering.grunner?.map((grunn) => grunn.årsak),
    })),
  };
}

export function mapMellomlagringTilFormFields(
  mellomlagringData: Partial<BeslutterFormFields>,
  vurderingerFraGrunnlag: BeslutterFormFields
): BeslutterFormFields {
  const mellomlagredeVurderinger = new Map(
    (mellomlagringData.totrinnsvurderinger ?? []).map((vurdering) => [vurdering.definisjon, vurdering])
  );

  return {
    totrinnsvurderinger: vurderingerFraGrunnlag.totrinnsvurderinger.map((vurdering) => {
      const mellomlagret = mellomlagredeVurderinger.get(vurdering.definisjon);
      if (!mellomlagret) {
        return vurdering;
      }
      const godkjent = mellomlagret.godkjent as JaEllerNei | 'true' | 'false' | undefined;
      const { begrunnelse = vurdering.begrunnelse, grunner = vurdering.grunner } = mellomlagret;
      return {
        ...vurdering,
        godkjent: godkjent === 'true' ? JaEllerNei.Ja : godkjent === 'false' ? JaEllerNei.Nei : godkjent,
        begrunnelse,
        grunner,
      };
    }),
  };
}

/** Alle må vurderes, med mindre minst én er underkjent. */
export function finnVurderingerSomMåVurderes(
  data: BeslutterFormFields
): { index: number; definisjon: AvklaringsbehovKode }[] {
  if (data.totrinnsvurderinger.some((vurdering) => vurdering.godkjent === JaEllerNei.Nei)) {
    return [];
  }

  return data.totrinnsvurderinger
    .map((vurdering, index) => ({ index, definisjon: vurdering.definisjon, godkjent: vurdering.godkjent }))
    .filter((vurdering) => vurdering.godkjent === undefined)
    .map(({ index, definisjon }) => ({ index, definisjon }));
}

export function mapFormFieldsTilLøsBehov(
  data: BeslutterFormFields,
  behandlingVersjon: number,
  referanse: string
): LøsAvklaringsbehovPåBehandling {
  const vurderteFelter = data.totrinnsvurderinger.filter((vurdering) => vurdering.godkjent !== undefined);

  return {
    behandlingVersjon,
    behov: {
      behovstype: Behovstype.FATTE_VEDTAK_KODE,
      vurderinger: vurderteFelter.map((vurdering) => {
        if (vurdering.godkjent === JaEllerNei.Ja) {
          return {
            definisjon: vurdering.definisjon,
            godkjent: true,
          };
        }
        return {
          definisjon: vurdering.definisjon,
          godkjent: getTrueFalseEllerUndefined(vurdering.godkjent),
          grunner: vurdering.grunner?.map((grunn) => ({ årsak: grunn })),
          begrunnelse: vurdering.begrunnelse,
        };
      }),
    },
    referanse,
  };
}
