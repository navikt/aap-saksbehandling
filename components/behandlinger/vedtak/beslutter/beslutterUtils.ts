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
    totrinnsvurderinger: vurderingerFraGrunnlag.totrinnsvurderinger.map((vurdering) => ({
      ...vurdering,
      ...mellomlagredeVurderinger.get(vurdering.definisjon),
    })),
  };
}

export function finnVurderingerSomMåVurderes(
  data: BeslutterFormFields
): { index: number; definisjon: AvklaringsbehovKode }[] {
  const vurderinger: { index: number; definisjon: AvklaringsbehovKode }[] = [];
  let måTaStillingTilResten = false;

  data.totrinnsvurderinger.forEach((vurdering, index) => {
    if (vurdering.godkjent === JaEllerNei.Ja) {
      måTaStillingTilResten = true;
    } else if (vurdering.godkjent === JaEllerNei.Nei) {
      måTaStillingTilResten = false;
    } else if (måTaStillingTilResten) {
      vurderinger.push({ index, definisjon: vurdering.definisjon });
    }
  });

  return vurderinger;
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
