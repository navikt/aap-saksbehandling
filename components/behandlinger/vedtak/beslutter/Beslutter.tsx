'use client';

import {
  AvklaringsbehovKode,
  FatteVedtakGrunnlag,
  LøsAvklaringsbehovPåBehandling,
  MellomlagretVurdering,
  ToTrinnsVurderingGrunn,
} from 'lib/types/types';
import { Button, Detail, HStack, Label, VStack } from '@navikt/ds-react';
import { ReactNode } from 'react';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { formaterDatoMedTidspunktForFrontend } from 'lib/utils/date';
import { useInnloggetBruker } from 'hooks/BrukerHook';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import {
  Behovstype,
  getJaNeiEllerUndefined,
  getTrueFalseEllerUndefined,
  JaEllerNei,
  mapBehovskodeTilBehovstype,
} from 'lib/utils/form';
import { brukerErBeslutter } from 'lib/utils/innloggetBruker';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { Alert } from 'components/alert/Alert';
import { BeslutterForm } from 'components/behandlinger/vedtak/beslutter/beslutterform/BeslutterForm';
import { LøsBehovOgGåTilNesteStegStatusAlert } from 'components/løsbehovoggåtilnestestegstatusalert/LøsBehovOgGåTilNesteStegStatusAlert';
import { useConfigForm } from 'components/form/FormHook';
import { FormProvider, useFieldArray } from 'react-hook-form';
import { BeslutterKort } from 'components/behandlinger/vedtak/beslutter/beslutterkort/BeslutterKort';

interface Props {
  grunnlag: FatteVedtakGrunnlag;
  readOnly: boolean;
  behandlingsversjon: number;
  oppsummeringer: Partial<Record<AvklaringsbehovKode, ReactNode>>;
  initialMellomlagretVurdering?: MellomlagretVurdering;
}

export interface FormFields {
  godkjent?: JaEllerNei;
  begrunnelse?: string;
  grunner?: ToTrinnsVurderingGrunn[];
  avklaringsbehovKode: AvklaringsbehovKode;
}

export interface BeslutterFormFields {
  vurderinger: FormFields[];
}

export const Beslutter = ({
  grunnlag,
  readOnly,
  behandlingsversjon,
  oppsummeringer,
  initialMellomlagretVurdering,
}: Props) => {
  const innloggetBruker = useInnloggetBruker();
  const { behandlingsreferanse } = useParamsMedType();
  const { løsAvklaringsbehov, løsAvklaringsbehovIsLoading, løsAvklaringsbehovStatus, løsAvklaringsbehovError } =
    useLøsAvklaringsbehov('FATTE_VEDTAK');

  const vurderingerFraGrunnlag = mapGrunnlagTilFormFields(grunnlag);
  const defaultValue = initialMellomlagretVurdering
    ? mapMellomlagringTilFormFields(JSON.parse(initialMellomlagretVurdering.data), vurderingerFraGrunnlag)
    : vurderingerFraGrunnlag;

  const { form } = useConfigForm<BeslutterFormFields>({
    vurderinger: {
      type: 'fieldArray',
      defaultValue: defaultValue.vurderinger,
    },
  });

  const { nullstillMellomlagretVurdering, mellomlagretVurdering, slettMellomlagring } = useMellomlagring(
    Behovstype.FATTE_VEDTAK_KODE,
    initialMellomlagretVurdering,
    form
  );

  const { fields } = useFieldArray({
    control: form.control,
    name: 'vurderinger',
    rules: {
      validate: (vurderinger) => {
        const vurderingerSomIkkeErVurdert = vurderinger.filter((vurdering) => vurdering.godkjent !== undefined);
        if (!vurderingerSomIkkeErVurdert.length) {
          return 'Du må gjøre minst én vurdering.';
        }
      },
    },
  });

  const validerVurderinger = (data: BeslutterFormFields) => {
    let isError = false;

    data.vurderinger.forEach((vurdering, i) => {
      if (vurdering.godkjent === JaEllerNei.Ja) {
        const neste = data.vurderinger[i + 1];
        if (neste && !neste.godkjent) {
          form.setError(`vurderinger.${i + 1}.godkjent`, {
            type: 'validate',
            message: 'Du må ta stilling til alle vilkårsvurderinger hvis du ikke underkjenner.',
          });
          isError = true;
        }
      }
    });
    return !isError;
  };

  const sendInnBeslutning = form.handleSubmit((data) => {
    if (!validerVurderinger(data)) {
      return;
    }

    const assessedFields = data.vurderinger.filter((vurdering) => vurdering.godkjent !== undefined);

    const behovParams: LøsAvklaringsbehovPåBehandling = {
      behandlingVersjon: behandlingsversjon,
      behov: {
        behovstype: Behovstype.FATTE_VEDTAK_KODE,
        vurderinger: assessedFields.map((vurdering) => {
          if (vurdering.godkjent === JaEllerNei.Ja) {
            return {
              definisjon: vurdering.avklaringsbehovKode,
              godkjent: true,
            };
          }
          return {
            definisjon: vurdering.avklaringsbehovKode,
            godkjent: getTrueFalseEllerUndefined(vurdering.godkjent),
            grunner: vurdering.grunner?.map((grunn) => ({ årsak: grunn })),
            begrunnelse: vurdering.begrunnelse,
          };
        }),
      },
      referanse: behandlingsreferanse,
    };

    løsAvklaringsbehov(behovParams, nullstillMellomlagretVurdering);
  });

  return (
    <VStack gap={'space-12'}>
      {grunnlag.harTilgangTilÅSaksbehandle && !readOnly && (
        <form autoComplete={'off'} onSubmit={sendInnBeslutning}>
          <VStack gap={'space-12'}>
            <Label>Beslutter</Label>
            {grunnlag.harGjortVilkårsvurderingerPåBehandling && brukerErBeslutter(innloggetBruker) && !readOnly && (
              <Alert variant={'info'}>Du har jobbet på denne behandlingen tidligere og kan ikke være beslutter.</Alert>
            )}

            <FormProvider {...form}>
              {fields.map((field, index) => (
                <BeslutterKort
                  key={field.id}
                  tittel={mapBehovskodeTilBehovstype(field.avklaringsbehovKode)}
                  index={index}
                >
                  {oppsummeringer[field.avklaringsbehovKode]}
                  <BeslutterForm index={index} sendInnBeslutning={sendInnBeslutning} />
                </BeslutterKort>
              ))}
            </FormProvider>

            {form.formState.errors.vurderinger?.root && (
              <Alert variant={'error'}>{form.formState.errors.vurderinger.root.message}</Alert>
            )}

            <LøsBehovOgGåTilNesteStegStatusAlert
              status={løsAvklaringsbehovStatus}
              løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
            />

            <HStack justify={'space-between'} align={'baseline'}>
              <Button type="submit" className={'fit-content'} loading={løsAvklaringsbehovIsLoading}>
                Bekreft alt
              </Button>

              {mellomlagretVurdering && (
                <HStack align={'baseline'}>
                  <Detail>{`Utkast lagret ${formaterDatoMedTidspunktForFrontend(mellomlagretVurdering.vurdertDato)} (${mellomlagretVurdering.vurdertAv})`}</Detail>
                  <Button
                    style={{ marginTop: '-5px', marginBottom: '-5px' }}
                    type={'button'}
                    size={'small'}
                    variant={'tertiary'}
                    onClick={() => {
                      slettMellomlagring(() => form.reset(mapGrunnlagTilFormFields(grunnlag)));
                    }}
                  >
                    Slett utkast
                  </Button>
                </HStack>
              )}
            </HStack>
          </VStack>
        </form>
      )}
    </VStack>
  );
};

function mapGrunnlagTilFormFields(grunnlag: FatteVedtakGrunnlag): BeslutterFormFields {
  return {
    vurderinger: grunnlag.vurderinger.map((vurdering) => ({
      avklaringsbehovKode: vurdering.definisjon,
      godkjent: getJaNeiEllerUndefined(vurdering.godkjent),
      begrunnelse: vurdering.begrunnelse ?? '',
      grunner: vurdering.grunner?.map((grunn) => grunn.årsak),
    })),
  };
}

function mapMellomlagringTilFormFields(
  mellomlagringData: unknown,
  vurderingerFraGrunnlag: BeslutterFormFields
): BeslutterFormFields {
  const mellomlagring: Partial<BeslutterFormFields> = erMellomlagringFraGammelVersjon(mellomlagringData)
    ? migrerGammerMellomlagringTilNy(mellomlagringData)
    : (mellomlagringData as Partial<BeslutterFormFields>);

  const mellomlagredeVurderinger = new Map(
    (mellomlagring.vurderinger ?? []).map((vurdering) => [vurdering.avklaringsbehovKode, vurdering])
  );

  return {
    vurderinger: vurderingerFraGrunnlag.vurderinger.map((vurdering) => ({
      ...vurdering,
      ...mellomlagredeVurderinger.get(vurdering.avklaringsbehovKode),
    })),
  };
}

interface LegacyMellomlagring {
  totrinnsvurderinger: {
    definisjon: AvklaringsbehovKode;
    godkjent?: JaEllerNei | 'true' | 'false';
    begrunnelse?: string;
    grunner?: ToTrinnsVurderingGrunn[];
    årsakFritekst?: string;
  }[];
}

function erMellomlagringFraGammelVersjon(data: unknown): data is LegacyMellomlagring {
  return typeof data === 'object' && data !== null && 'totrinnsvurderinger' in data;
}

function migrerGammerMellomlagringTilNy(data: LegacyMellomlagring): Partial<BeslutterFormFields> {
  return {
    vurderinger: data.totrinnsvurderinger.map((vurdering) => {
      const begrunnelse =
        vurdering.årsakFritekst && !vurdering.begrunnelse?.includes(vurdering.årsakFritekst)
          ? `${vurdering.begrunnelse ?? ''}\n\nAnnet: ${vurdering.årsakFritekst}`
          : (vurdering.begrunnelse ?? '');

      return {
        avklaringsbehovKode: vurdering.definisjon,
        godkjent:
          vurdering.godkjent === 'true' || vurdering.godkjent === 'false'
            ? getJaNeiEllerUndefined(vurdering.godkjent === 'true')
            : vurdering.godkjent,
        begrunnelse,
        grunner: vurdering.grunner,
      };
    }),
  };
}
