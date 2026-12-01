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
import { TotrinnsvurderingDevtools } from 'components/totrinnsvurdering/totrinnsvurderingform/TotrinnsvurderingDevtools';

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
  definisjon: AvklaringsbehovKode;
}

export interface BeslutterFormFields {
  totrinnsvurderinger: FormFields[];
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
    totrinnsvurderinger: {
      type: 'fieldArray',
      defaultValue: defaultValue.totrinnsvurderinger,
    },
  });

  const { nullstillMellomlagretVurdering, mellomlagretVurdering, slettMellomlagring } = useMellomlagring(
    Behovstype.FATTE_VEDTAK_KODE,
    initialMellomlagretVurdering,
    form
  );

  const { fields } = useFieldArray({
    control: form.control,
    name: 'totrinnsvurderinger',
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
    // Etter en godkjent vurdering må alle påfølgende vurderinger vurderes, helt til en eventuell underkjenning.
    let måTaStillingTilResten = false;

    data.totrinnsvurderinger.forEach((vurdering, i) => {
      if (vurdering.godkjent === JaEllerNei.Ja) {
        måTaStillingTilResten = true;
      } else if (vurdering.godkjent === JaEllerNei.Nei) {
        måTaStillingTilResten = false;
      } else if (måTaStillingTilResten) {
        form.setError(`totrinnsvurderinger.${i}.godkjent`, {
          type: 'validate',
          message: 'Du må ta stilling til alle vilkårsvurderinger hvis du ikke underkjenner.',
        });
        isError = true;
      }
    });
    return !isError;
  };

  const sendInnBeslutning = form.handleSubmit((data) => {
    if (!validerVurderinger(data)) {
      return;
    }

    const assessedFields = data.totrinnsvurderinger.filter((vurdering) => vurdering.godkjent !== undefined);

    const behovParams: LøsAvklaringsbehovPåBehandling = {
      behandlingVersjon: behandlingsversjon,
      behov: {
        behovstype: Behovstype.FATTE_VEDTAK_KODE,
        vurderinger: assessedFields.map((vurdering) => {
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
                <BeslutterKort key={field.id} tittel={mapBehovskodeTilBehovstype(field.definisjon)} index={index}>
                  {oppsummeringer[field.definisjon]}
                  <BeslutterForm index={index} sendInnBeslutning={sendInnBeslutning} />
                </BeslutterKort>
              ))}
            </FormProvider>

            {form.formState.errors.totrinnsvurderinger?.root && (
              <Alert variant={'error'}>{form.formState.errors.totrinnsvurderinger.root.message}</Alert>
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

            <TotrinnsvurderingDevtools form={form} />
          </VStack>
        </form>
      )}
    </VStack>
  );
};

function mapGrunnlagTilFormFields(grunnlag: FatteVedtakGrunnlag): BeslutterFormFields {
  return {
    totrinnsvurderinger: grunnlag.vurderinger.map((vurdering) => ({
      definisjon: vurdering.definisjon,
      godkjent: getJaNeiEllerUndefined(vurdering.godkjent),
      begrunnelse: vurdering.begrunnelse ?? '',
      grunner: vurdering.grunner?.map((grunn) => grunn.årsak),
    })),
  };
}

function mapMellomlagringTilFormFields(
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
