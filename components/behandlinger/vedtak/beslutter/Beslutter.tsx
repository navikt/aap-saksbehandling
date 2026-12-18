'use client';

import {
  AvklaringsbehovKode,
  FatteVedtakGrunnlag,
  MellomlagretVurdering,
  ToTrinnsVurderingGrunn,
} from 'lib/types/types';
import { Button, Detail, Heading, HStack, VStack } from '@navikt/ds-react';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { formaterDatoMedTidspunktForFrontend } from 'lib/utils/date';
import { useInnloggetBruker } from 'hooks/BrukerHook';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import { Behovstype, JaEllerNei, mapBehovskodeTilBehovstype } from 'lib/utils/form';
import { brukerErBeslutter } from 'lib/utils/innloggetBruker';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { Alert } from 'components/alert/Alert';
import { BeslutterForm } from 'components/behandlinger/vedtak/beslutter/beslutterform/BeslutterForm';
import { LøsBehovOgGåTilNesteStegStatusAlert } from 'components/løsbehovoggåtilnestestegstatusalert/LøsBehovOgGåTilNesteStegStatusAlert';
import { useConfigForm } from 'components/form/FormHook';
import { FormProvider, useFieldArray } from 'react-hook-form';
import { BeslutterKort } from 'components/behandlinger/vedtak/beslutter/beslutterkort/BeslutterKort';
import { BeslutterDevtools } from 'components/behandlinger/vedtak/beslutter/BeslutterDevtools';
import {
  finnVurderingerSomMåVurderes,
  mapFormFieldsTilLøsBehov,
  mapGrunnlagTilFormFields,
  mapMellomlagringTilFormFields,
} from 'components/behandlinger/vedtak/beslutter/beslutterUtils';
import { hentFeilmeldingerForForm } from 'lib/utils/formerrors';
import { FormErrorSummary } from 'components/formerrorsummary/FormErrorSummary';
import { Vilkårsoppsummering } from 'lib/types/vilkaarsoppsummering';

import { Vilkårsinnhold } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkaarsinnhold';
import { VilkårsoppsummeringKort } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/VilkaarsoppsummeringKort';
import { isLocal } from 'lib/utils/environment';

interface Props {
  grunnlag: FatteVedtakGrunnlag;
  vilkårsoppsummering?: Vilkårsoppsummering;
  readOnly: boolean;
  behandlingsversjon: number;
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
  vilkårsoppsummering,
  readOnly,
  behandlingsversjon,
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
        const vurderteVurderinger = vurderinger.filter((vurdering) => vurdering.godkjent !== undefined);
        if (!vurderteVurderinger.length) {
          return 'Du må gjøre minst én vurdering.';
        }
      },
    },
  });

  const validerVurderinger = (data: BeslutterFormFields) => {
    const vurderingerSomMåVurderes = finnVurderingerSomMåVurderes(data);
    vurderingerSomMåVurderes.forEach(({ index, definisjon }) => {
      form.setError(`totrinnsvurderinger.${index}.godkjent`, {
        type: 'validate',
        message: `Du må ta stilling til ${mapBehovskodeTilBehovstype(definisjon)} hvis du ikke underkjenner.`,
      });
    });
    return vurderingerSomMåVurderes.length === 0;
  };

  const sendInnBeslutning = form.handleSubmit((data) => {
    if (readOnly || !validerVurderinger(data)) {
      return;
    }

    const behovParams = mapFormFieldsTilLøsBehov(data, behandlingsversjon, behandlingsreferanse);

    løsAvklaringsbehov(behovParams, nullstillMellomlagretVurdering);
  });

  const skalReturnere = form.watch('totrinnsvurderinger').some((vurdering) => vurdering.godkjent === JaEllerNei.Nei);

  const formErrors = hentFeilmeldingerForForm(form.formState.errors);

  const finnOppsummering = (definisjon: AvklaringsbehovKode) =>
    vilkårsoppsummering?.avklaringsbehov.find((avklaringsbehov) => avklaringsbehov.avklaringsbehovKode === definisjon);

  /** Behov som bare finnes i oppsummeringen og ikke skal beslutes, vises etter kortene fra grunnlag.vurderinger. */
  const definisjonerUtenBeslutning = [
    ...new Set([
      ...grunnlag.vurderteAvklaringsbehov,
      ...(vilkårsoppsummering?.avklaringsbehov.map((behov) => behov.avklaringsbehovKode) ?? []),
    ]),
  ].filter((definisjon) => !fields.some((field) => field.definisjon === definisjon));

  return (
    <VStack gap={'space-12'}>
      <form autoComplete={'off'} onSubmit={sendInnBeslutning}>
        <VStack gap={'space-12'}>
          <Heading size={'medium'}>Beslutter</Heading>
          {grunnlag.harGjortVilkårsvurderingerPåBehandling && brukerErBeslutter(innloggetBruker) && (
            <Alert variant={'info'}>Du har jobbet på denne behandlingen tidligere og kan ikke være beslutter.</Alert>
          )}
          <FormProvider {...form}>
            {fields.map((field, index) => {
              const avklaringsbehov = finnOppsummering(field.definisjon);
              const endretSidenSist = grunnlag.vurderinger.find(
                (vurdering) => vurdering.definisjon === field.definisjon
              )?.endretSidenSist;

              return (
                <BeslutterKort
                  key={field.id}
                  tittel={mapBehovskodeTilBehovstype(field.definisjon)}
                  index={index}
                  endretSidenSist={endretSidenSist}
                >
                  <VStack gap={'space-16'}>
                    {avklaringsbehov ? (
                      <Vilkårsinnhold avklaringsbehov={avklaringsbehov} />
                    ) : (
                      <Alert variant={'info'}>Ingen oppsummering tilgjengelig for dette avklaringsbehovet.</Alert>
                    )}
                    <BeslutterForm
                      index={index}
                      sendInnBeslutning={sendInnBeslutning}
                      sendInnBeslutningIsLoading={løsAvklaringsbehovIsLoading}
                      readOnly={readOnly}
                    />
                  </VStack>
                </BeslutterKort>
              );
            })}
            {definisjonerUtenBeslutning.map((definisjon, kortIndex) => {
              const avklaringsbehov = finnOppsummering(definisjon);

              if (avklaringsbehov) {
                return (
                  <VilkårsoppsummeringKort
                    key={definisjon}
                    avklaringsbehovVurdering={avklaringsbehov}
                    nummer={fields.length + kortIndex + 1}
                  >
                    <Vilkårsinnhold avklaringsbehov={avklaringsbehov} />
                  </VilkårsoppsummeringKort>
                );
              }

              return (
                <BeslutterKort key={definisjon} tittel={mapBehovskodeTilBehovstype(definisjon)}>
                  <Alert variant={'info'}>Ingen oppsummering tilgjengelig for dette avklaringsbehovet.</Alert>
                </BeslutterKort>
              );
            })}
          </FormProvider>

          {form.formState.errors.totrinnsvurderinger?.root && (
            <Alert variant={'error'}>{form.formState.errors.totrinnsvurderinger.root.message}</Alert>
          )}
          <LøsBehovOgGåTilNesteStegStatusAlert
            status={løsAvklaringsbehovStatus}
            løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
          />
          <FormErrorSummary errorList={formErrors} />
          <HStack justify={'space-between'} align={'baseline'}>
            {!readOnly && (
              <Button type="submit" className={'fit-content'} loading={løsAvklaringsbehovIsLoading}>
                {skalReturnere ? 'Returner' : 'Beslutt vedtak'}
              </Button>
            )}
            {mellomlagretVurdering && (
              <HStack align={'baseline'}>
                <Detail>
                  {`Utkast lagret ${formaterDatoMedTidspunktForFrontend(
                    mellomlagretVurdering.vurdertDato
                  )} (${mellomlagretVurdering.vurdertAv})`}
                </Detail>
                {!readOnly && (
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
                )}
              </HStack>
            )}
          </HStack>

          {isLocal() && <BeslutterDevtools form={form} />}
        </VStack>
      </form>
    </VStack>
  );
};
