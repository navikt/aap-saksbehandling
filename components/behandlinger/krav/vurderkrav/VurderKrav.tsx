'use client';

import { KravGrunnlag, MellomlagretVurdering } from 'lib/types/types';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import { KravTabell } from 'components/behandlinger/krav/kravtabell/KravTabell';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { BodyShort, VStack } from '@navikt/ds-react';
import {
  byggInitiellMigrertKravVurdering,
  byggInitielleVurderinger,
  byggKravVurderingerFraSkjema,
  byggMigrertKravLøsningFraSkjema,
  finnKravVurderingByReferanse,
  finnMottattTidspunkt,
  finnMigrertKrav,
  finnSøknadUtenKravByReferanse,
  getKravVurderingerForSøknad,
  harIngenKravvurderinger,
  hentOriginaleFormFelter,
  KravVurderingFormFields,
  MigrertKravFormFields,
  migrertKravTilFormFields,
} from 'components/behandlinger/krav/vurderKravUtils';
import { KravBoks } from 'components/behandlinger/krav/kravboks/KravBoks';
import { MigrertKravBoks } from 'components/behandlinger/krav/migrertkravboks/MigrertKravBoks';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { Behovstype } from 'lib/utils/form';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import { VilkårskortMedFormOgMellomlagring } from 'components/vilkaarskort/vilkårskortmedformogmellomlagring/VilkårskortMedFormOgMellomlagring';
import { SubmitEventHandler, useState } from 'react';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import { MigrerteKravTabell } from 'components/behandlinger/krav/kravtabell/MigrerteKravTabell';
import { useFeatureFlag } from 'context/UnleashContext';
import { Alert } from 'components/alert/Alert';
import { FormErrorSummary } from 'components/formerrorsummary/FormErrorSummary';
import {
  byggKravUtkast,
  finnKravSomMåAvslås,
  KravValideringsfeil,
  validerKrav,
} from 'components/behandlinger/krav/kravValidering';
import { formaterDatoForFrontend } from 'lib/utils/date';

interface Props {
  grunnlag: KravGrunnlag;
  initialMellomlagretVurdering?: MellomlagretVurdering;
  behandlingVersjon: number;
  readOnly: boolean;
  harMigreringsbehov: boolean;
}

export interface KravFormFields {
  valgteKrav: string[];
  vurderinger: Record<string, KravVurderingFormFields>;
  migrertKravVurdering: MigrertKravFormFields;
}

export const VurderKrav = ({
  grunnlag,
  initialMellomlagretVurdering,
  behandlingVersjon,
  readOnly,
  harMigreringsbehov,
}: Props) => {
  const { behandlingsreferanse } = useParamsMedType();
  const kravManuellVurderingErEnablet = useFeatureFlag('KravManuellVurdering');

  const { visningModus, visningActions, formReadOnly } = useVilkårskortVisning(
    readOnly,
    'KRAV',
    initialMellomlagretVurdering
  );
  const umamiStartTidspunkt = useUmamiStartTidspunkt(visningModus);
  const defaultValues: KravFormFields = initialMellomlagretVurdering
    ? JSON.parse(initialMellomlagretVurdering.data)
    : {
        valgteKrav: grunnlag.søknaderUtenKravvurdering.map((s) => s.journalpostId.identifikator),
        vurderinger: byggInitielleVurderinger(grunnlag),
        migrertKravVurdering: byggInitiellMigrertKravVurdering(grunnlag),
      };

  const form = useForm<KravFormFields>({ defaultValues });
  const { control, setValue, getValues } = form;

  const { mellomlagretVurdering, slettMellomlagring } = useMellomlagring(
    Behovstype.VURDER_KRAV_KODE,
    initialMellomlagretVurdering,
    form
  );

  const { løsAvklaringsbehov, løsAvklaringsbehovStatus, løsAvklaringsbehovError, løsAvklaringsbehovIsLoading } =
    useLøsAvklaringsbehov('KRAV');

  const valgteKrav = useWatch({ control, name: 'valgteKrav' }) ?? [];
  const vurderingerIskjema = useWatch({ control, name: 'vurderinger' });
  const [valideringsfeil, setValideringsfeil] = useState<KravValideringsfeil[]>([]);

  const kravUtkast = byggKravUtkast(grunnlag, vurderingerIskjema ?? {});
  const kravSomMåAvslås = finnKravSomMåAvslås(kravUtkast.relevanteKrav);
  const visBegrensningInfo =
    kravManuellVurderingErEnablet && (kravSomMåAvslås.length > 0 || grunnlag.harFlereIkkeAvslåtteKrav);
  const harKravForSøknad =
    grunnlag.søknader.length +
      grunnlag.søknaderUtenKravvurdering.length +
      getKravVurderingerForSøknad(grunnlag.vedtatteVurderinger).length +
      getKravVurderingerForSøknad(grunnlag.nyeVurderinger).length >
    0;

  const visStandardMigrertKravSkjema = harMigreringsbehov && harIngenKravvurderinger(grunnlag);
  const migrertKrav = finnMigrertKrav(grunnlag.nyeVurderinger) ?? finnMigrertKrav(grunnlag.vedtatteVurderinger);
  const [migrertKravÅpen, setMigrertKravÅpen] = useState(visStandardMigrertKravSkjema);

  const lukkKrav = (referanse: string) => {
    const originaleFelter = hentOriginaleFormFelter(grunnlag, referanse);
    if (originaleFelter) {
      setValue(`vurderinger.${referanse}`, originaleFelter);
    }

    setValue(
      'valgteKrav',
      (getValues('valgteKrav') ?? []).filter((r) => r !== referanse)
    );
  };

  const lukkMigrertKrav = () => {
    if (migrertKrav) {
      setValue('migrertKravVurdering', migrertKravTilFormFields(migrertKrav));
    }

    setMigrertKravÅpen(false);
  };

  const toggleMigrertKravÅpen = () => {
    if (migrertKravÅpen) {
      lukkMigrertKrav();
    } else {
      setMigrertKravÅpen(true);
    }
  };

  const handleSubmit: SubmitEventHandler = (event) => {
    form.handleSubmit((data) => {
      if (kravManuellVurderingErEnablet) {
        const feil = validerKrav(
          grunnlag,
          byggKravUtkast(grunnlag, data.vurderinger),
          migrertKravÅpen || migrertKrav != null
        );
        setValideringsfeil(feil);
        if (feil.length > 0) return;
      }

      const migrertKravLøsning = byggMigrertKravLøsningFraSkjema(grunnlag, data.migrertKravVurdering, migrertKravÅpen);

      løsAvklaringsbehov(
        {
          behandlingVersjon,
          referanse: behandlingsreferanse,
          behov: {
            behovstype: Behovstype.VURDER_KRAV_KODE,
            kravVurderinger: [
              ...byggKravVurderingerFraSkjema(grunnlag, data.vurderinger),
              ...(migrertKravLøsning ? [migrertKravLøsning] : []),
            ],
          },
        },
        () => {
          loggUmamiVarighet('STEG_KRAV_VARIGHET', umamiStartTidspunkt, Date.now());
          visningActions.onBekreftClick();
          slettMellomlagring();
        }
      );
    })(event);
  };

  return (
    <VilkårskortMedFormOgMellomlagring
      heading="Vurder krav"
      steg="KRAV"
      vilkårTilhørerNavKontor={false}
      isLoading={løsAvklaringsbehovIsLoading}
      status={løsAvklaringsbehovStatus}
      løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
      visningModus={visningModus}
      visningActions={visningActions}
      onDeleteMellomlagringClick={() =>
        slettMellomlagring(() => {
          form.reset();
        })
      }
      mellomlagretVurdering={mellomlagretVurdering}
      onSubmit={handleSubmit}
      formReset={() => form.reset()}
    >
      <VStack gap={'space-16'}>
        <FormProvider {...form}>
          <VStack gap="space-16">
            {valideringsfeil.length > 0 && <FormErrorSummary errorList={valideringsfeil} />}
            {visBegrensningInfo && <BegrensningInfo kravSomMåAvslås={kravSomMåAvslås} />}
            {migrertKrav && (
              <MigrerteKravTabell
                migrertKrav={migrertKrav}
                readOnly={formReadOnly}
                åpen={migrertKravÅpen}
                onToggleÅpen={toggleMigrertKravÅpen}
              />
            )}
            {migrertKravÅpen && <MigrertKravBoks erNyRad={migrertKrav == null} onLukk={lukkMigrertKrav} />}

            {harKravForSøknad && (
              <KravTabell grunnlag={grunnlag} readOnly={formReadOnly || !kravManuellVurderingErEnablet} />
            )}

            {kravManuellVurderingErEnablet &&
              valgteKrav.map((referanse) => {
                const krav = finnKravVurderingByReferanse(grunnlag, referanse);
                const søknad = !krav ? finnSøknadUtenKravByReferanse(grunnlag, referanse) : undefined;
                if (!krav && !søknad) return null;

                const erVedtatt = krav ? grunnlag.vedtatteVurderinger.some((v) => v.referanse === referanse) : false;

                return (
                  <KravBoks
                    key={referanse}
                    innhold={
                      krav
                        ? { kilde: 'EKSISTERENDE', krav, mottattTidspunkt: finnMottattTidspunkt(grunnlag, krav) }
                        : { kilde: 'NY_SØKNAD', søknad: søknad! }
                    }
                    erVedtatt={erVedtatt}
                    onLukk={() => lukkKrav(referanse)}
                  />
                );
              })}
          </VStack>
        </FormProvider>
      </VStack>
    </VilkårskortMedFormOgMellomlagring>
  );
};

const BegrensningInfo = ({ kravSomMåAvslås }: { kravSomMåAvslås: ReturnType<typeof finnKravSomMåAvslås> }) => {
  const datoer = kravSomMåAvslås.map((krav) => formaterDatoForFrontend(krav.søknadsdato));
  const datoTekst = datoer.length > 1 ? `${datoer.slice(0, -1).join(', ')} og ${datoer.at(-1)}` : datoer[0];

  return (
    <Alert variant={'info'}>
      <BodyShort size={'small'}>
        Saken kan bare ha ett krav uten avslag etter § 11-27, og det må være kravet med senest søknadsdato.{' '}
        {datoTekst
          ? `Krav med søknadsdato ${datoTekst} må få avslag i steget for § 11-27.`
          : 'De andre kravene må få avslag i steget for § 11-27.'}{' '}
        Du kan fortsette her.
      </BodyShort>
    </Alert>
  );
};
