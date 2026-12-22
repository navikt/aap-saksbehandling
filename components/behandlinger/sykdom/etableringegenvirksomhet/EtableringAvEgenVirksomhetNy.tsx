'use client';

import { VilkårskortPeriodisert } from 'components/vilkaarskort/vilkårskortperiodisert/VilkårskortPeriodisert';
import { Box, HStack, VStack } from '@navikt/ds-react';
import {
  NyVurderingExpandableCard,
  skalVæreInitiellEkspandert,
} from 'components/periodisering/nyvurderingexpandablecard/NyVurderingExpandableCard';
import { gyldigDatoEllerNull } from 'lib/validation/dateValidation';
import { finnesFeilForVurdering, hentFeilmeldingerForForm } from 'lib/utils/formerrors';
import React, { SubmitEventHandler, useState } from 'react';
import {
  EtableringEgenVirksomhetGrunnlagResponse,
  EtableringEgenVirksomhetLøsningDto,
  EtableringEgenVirksomhetVurderingResponse,
  EtableringEierBrukerVirksomheten,
  MellomlagretVurdering,
  Periode,
  VurderingFormMeta,
} from 'lib/types/types';
import { useFieldArray, useForm } from 'react-hook-form';
import { TextFieldWrapper } from 'components/form/textfieldwrapper/TextFieldWrapper';
import { useAccordionsSignal } from 'hooks/AccordionSignalHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { Behovstype, JaEllerNei } from 'lib/utils/form';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import {
  getDefaultValuesFromGrunnlag,
  mapEtableringEgenVirksomhetVurderingTilDto,
  nyVurderingErOppfylt,
  tidligereVurderingErOppfylt,
  tomEtableringAvEgenVirksomhetVurdering,
} from 'components/behandlinger/sykdom/etableringegenvirksomhet/etablering-av-egen-virksomhet-utils-ny';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { getErOppfyltEllerIkkeStatus } from 'components/periodisering/VurderingStatusTag';
import { EtableringEgenVirksomhetTidligereVurderingNy } from 'components/behandlinger/sykdom/etableringegenvirksomhet/EtableringAvEgenVirksomhetTidligereVurderingNy';
import { TidligereVurderingExpandableCard } from 'components/periodisering/tidligerevurderingexpandablecard/TidligereVurderingExpandableCard';
import { Dato } from 'lib/types/Dato';
import { addDays, parseISO } from 'date-fns';
import { formaterDatoForFrontend, parseDatoFraDatePicker } from 'lib/utils/date';
import { IkkeVurderbarPeriode } from 'components/periodisering/IkkeVurderbarPeriode';
import { validerPeriodiserteVurderingerMotIkkeRelevantePerioder } from 'lib/utils/validering';
import { EksterneLenkerIVilkårskort } from 'components/vilkaarskort/eksternelenkerivilkårskort/EksterneLenkerIVilkårskort';
import { Alert } from 'components/alert/Alert';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import { Buildings3Icon } from '@navikt/aksel-icons';
import { EtableringAvEgenVirksomhetFormInputNy } from './EtableringAvEgenVirksomhetFormNy';
import styles from './EtableringAvEgenVirksomhet.module.css';
import { VirksomhetFaseTag } from './VirksomhetFaseTag';
import { EtableringEgenVirksomhetVurderingV0 } from './EtableringAvEgenVirksomhetVurderingV0';

export type EtableringFase = EtableringEgenVirksomhetVurderingResponse['fase'];

interface Props {
  behandlingVersjon: number;
  readOnly: boolean;
  grunnlag: EtableringEgenVirksomhetGrunnlagResponse;
  initialMellomlagretVurdering?: MellomlagretVurdering;
}
export interface EtableringAvEgenVirksomhetVurderingForm extends VurderingFormMeta {
  fraDato: string;
  begrunnelse: string;
  foreliggerEnNæringsfagligVurdering: JaEllerNei | undefined;
  erVirksomhetenNy: JaEllerNei | undefined;
  eierBrukerVirksomheten: EtableringEierBrukerVirksomheten;
  antasDetAtEtableringenFørerTilSelvforsørgelse: JaEllerNei | undefined;
  fase: EtableringFase | undefined;
  erRegistrertINødvendigeOffentligeRegister: JaEllerNei | undefined;
  jobberBrukerAktivMedVirksomheten: JaEllerNei | undefined;
  versjon?: Versjon;
  utviklingsPerioder?: Periode[] | null;
  oppstartsPerioder?: Periode[] | null;
}

type Versjon = EtableringEgenVirksomhetLøsningDto['versjon'];

const versjonerFra = (form: Partial<EtableringAvEgenVirksomhetForm>): Versjon[] =>
  form.vurderinger?.map((vurdering) => vurdering.versjon ?? 'V1') ?? [];

export interface EtableringAvEgenVirksomhetForm {
  vurderinger: EtableringAvEgenVirksomhetVurderingForm[];
  virksomhetNavn: string | undefined;
}
export const EtableringAvEgenVirksomhetNy = ({
  readOnly,
  initialMellomlagretVurdering,
  grunnlag,
  behandlingVersjon,
}: Props) => {
  const { behandlingsreferanse } = useParamsMedType();

  const { accordionsSignal, closeAllAccordions } = useAccordionsSignal();

  const { løsAvklaringsbehov, løsAvklaringsbehovIsLoading, løsAvklaringsbehovStatus, løsAvklaringsbehovError } =
    useLøsAvklaringsbehov('ETABLERING_EGEN_VIRKSOMHET');

  const defaultValues: EtableringAvEgenVirksomhetForm = initialMellomlagretVurdering
    ? JSON.parse(initialMellomlagretVurdering.data)
    : getDefaultValuesFromGrunnlag(grunnlag);

  if (!defaultValues.virksomhetNavn?.trim()) {
    defaultValues.virksomhetNavn = getDefaultValuesFromGrunnlag(grunnlag).virksomhetNavn;
  }

  const { visningActions, formReadOnly, visningModus, erAktivUtenAvbryt } = useVilkårskortVisning(
    readOnly,
    'ETABLERING_EGEN_VIRKSOMHET',
    initialMellomlagretVurdering
  );
  const umamiStartTidspunkt = useUmamiStartTidspunkt(visningModus);

  const form = useForm<EtableringAvEgenVirksomhetForm>({ defaultValues, shouldUnregister: true });
  const { fields: nyeVurderinger, append, remove } = useFieldArray({ control: form.control, name: 'vurderinger' });
  const [versjoner, setVersjoner] = useState<Versjon[]>(versjonerFra(defaultValues));

  const { slettMellomlagring, mellomlagretVurdering, nullstillMellomlagretVurdering } = useMellomlagring(
    Behovstype.ETABLERING_EGEN_VIRKSOMHET_KODE,
    initialMellomlagretVurdering,
    form
  );

  const erLagretVurdering = formReadOnly && !mellomlagretVurdering;

  const handleSubmit: SubmitEventHandler = (event) => {
    form.handleSubmit((data) => {
      // Må finnes minst en oppstart eller utviklingsperiode hvis vilkår er oppfylt
      let validerTidsplan = true;
      data.vurderinger.forEach((vurdering) => {
        const erOppfylt = nyVurderingErOppfylt(vurdering);
        if (erOppfylt) {
          if (vurdering.fraDato == undefined && vurdering.fase == undefined) {
            validerTidsplan = false;
            form.setError('root', {
              type: 'custom',
              message: 'Det må være minst en periode lagt i oppstartperiode eller utviklingsperiode.',
            });
          }
        }
      });

      if (!validerTidsplan) {
        form.setError(`root`, {
          type: 'custom',
          message: 'Vurderingen overlapper med en ikke-relevant periode',
        });
      }
      if (!validerTidsplan) {
        return;
      }
      const validering = validerPeriodiserteVurderingerMotIkkeRelevantePerioder({
        nyeVurderinger: data.vurderinger,
        form,
        grunnlag,
      });
      if (!validering) {
        return;
      }
      løsAvklaringsbehov(
        {
          behandlingVersjon: behandlingVersjon,
          behov: {
            behovstype: Behovstype.ETABLERING_EGEN_VIRKSOMHET_KODE,
            løsningerForPerioder: data.vurderinger.map((vurdering, index) => {
              const sisteVurdering = index === data.vurderinger.length - 1;
              const tilDato = sisteVurdering ? undefined : data.vurderinger[index + 1].fraDato;
              return mapEtableringEgenVirksomhetVurderingTilDto(
                vurdering,
                data.virksomhetNavn!,
                tilDato,
                versjoner[index] ?? 'V1'
              );
            }),
          },
          referanse: behandlingsreferanse,
        },
        () => {
          loggUmamiVarighet('STEG_ETABLERING_EGEN_VIRKSOMHET_VARIGHET', umamiStartTidspunkt, Date.now());
          nullstillMellomlagretVurdering();
          visningActions.onBekreftClick();
          closeAllAccordions();
        }
      );
    })(event);
  };

  function nullstillSkjema() {
    const verdier = getDefaultValuesFromGrunnlag(grunnlag);
    form.reset(verdier);
    form.resetField('virksomhetNavn');
    setVersjoner(versjonerFra(verdier));
  }

  function leggTilVurdering() {
    append(tomEtableringAvEgenVirksomhetVurdering());
    setVersjoner((nåværende) => [...nåværende, 'V1']);
  }

  function onSlettVurdering(index: number) {
    remove(index);
    setVersjoner((nåværende) => nåværende.filter((_, i) => i !== index));
  }

  function sluttdato(index: number): Date | null {
    const nesteFom = form.watch(`vurderinger.${index + 1}.fraDato`);
    if (nesteFom) return gyldigDatoEllerNull(nesteFom);

    const tom = grunnlag.nyeVurderinger[index]?.tom;
    if (!tom) return null;

    const sisteDato = gyldigDatoEllerNull(formaterDatoForFrontend(tom));
    return sisteDato ? addDays(sisteDato, 1) : null;
  }

  function v0Vurdering(index: number) {
    const fraDato = form.watch(`vurderinger.${index}.fraDato`);
    if (!gyldigDatoEllerNull(fraDato)) return undefined;
    const fom = new Dato(fraDato).formaterForBackend();
    return grunnlag.nyeVurderinger.find((v) => v.fom === fom);
  }

  const vedtatteVurderinger = grunnlag.sisteVedtatteVurderinger;
  const foersteNyePeriode = nyeVurderinger.length > 0 ? form.watch('vurderinger.0.fraDato') : null;
  const errorList = hentFeilmeldingerForForm(form.formState.errors);
  const ikkeForsteVurdering = vedtatteVurderinger.length > 0 || nyeVurderinger.length > 1;

  return (
    <VilkårskortPeriodisert
      heading={'§ 11-15 Etablering av egen virksomhet (valgfritt)'}
      steg={'ETABLERING_EGEN_VIRKSOMHET'}
      vilkårTilhørerNavKontor={true}
      onSubmit={handleSubmit}
      status={løsAvklaringsbehovStatus}
      isLoading={løsAvklaringsbehovIsLoading}
      løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
      mellomlagretVurdering={mellomlagretVurdering}
      onDeleteMellomlagringClick={() => slettMellomlagring(() => nullstillSkjema())}
      visningModus={visningModus}
      visningActions={visningActions}
      formReset={nullstillSkjema}
      onLeggTilVurdering={leggTilVurdering}
      errorList={errorList}
    >
      <VStack gap={'space-16'}>
        <EksterneLenkerIVilkårskort steg={'ETABLERING_EGEN_VIRKSOMHET'} />
        {grunnlag.ikkeRelevantePerioder.map((vurdering) => (
          <IkkeVurderbarPeriode
            key={crypto.randomUUID()}
            fom={parseISO(vurdering.fom)}
            tom={vurdering.tom != null ? parseISO(vurdering.tom) : null}
            alertMelding={'Vilkåret kan ikke vurderes for denne perioden.'}
            foersteNyePeriodeFraDato={undefined}
          ></IkkeVurderbarPeriode>
        ))}
        {(vedtatteVurderinger.length > 0 || nyeVurderinger.length > 0) && (
          <Box
            background="default"
            padding="space-0"
            borderRadius="12"
            borderWidth="1"
            borderColor="neutral-subtle"
            className={styles.oppholdGruppe}
          >
            <Box background="neutral-soft" padding="space-12" className={styles.oppholdHeader}>
              <HStack gap="space-16" align="center">
                <Buildings3Icon title={'Etabler egen virksomhet'} fontSize="1.5rem" aria-hidden />
                <TextFieldWrapper
                  name={'virksomhetNavn'}
                  control={form.control}
                  type={'text'}
                  label={'Virksomheten det søkes for'}
                  size={'small'}
                  readOnly={formReadOnly || ikkeForsteVurdering}
                  rules={{ required: nyeVurderinger.length > 0 && 'Du må skrive inn navnet på virksomheten' }}
                />
              </HStack>
            </Box>
            <Box padding="space-16">
              <VStack gap="space-2">
                {vedtatteVurderinger.map((vurdering) => (
                  <TidligereVurderingExpandableCard
                    key={vurdering.fom}
                    customTag={<VirksomhetFaseTag fase={vurdering.fase} />}
                    fom={parseISO(vurdering.fom)}
                    tom={vurdering.tom != null ? parseISO(vurdering.tom) : null}
                    førsteNyePeriodeFraDato={
                      foersteNyePeriode != null ? parseDatoFraDatePicker(foersteNyePeriode) : null
                    }
                    vurderingStatus={getErOppfyltEllerIkkeStatus(tidligereVurderingErOppfylt(vurdering))}
                    vurderingerMeta={vurdering.vurderingerMeta}
                  >
                    <EtableringEgenVirksomhetTidligereVurderingNy vurdering={vurdering} />
                  </TidligereVurderingExpandableCard>
                ))}
                {nyeVurderinger.map((vurdering, index) => (
                  <NyVurderingExpandableCard
                    key={vurdering.id}
                    accordionsSignal={accordionsSignal}
                    fraDato={gyldigDatoEllerNull(form.watch(`vurderinger.${index}.fraDato`))}
                    vurderingStatus={getErOppfyltEllerIkkeStatus(
                      erLagretVurdering
                        ? grunnlag.nyeVurderinger[index]?.oppfylt
                        : nyVurderingErOppfylt(form.watch(`vurderinger.${index}`))
                    )}
                    customTag={
                      erLagretVurdering ? (
                        <VirksomhetFaseTag fase={grunnlag.nyeVurderinger[index]?.fase} />
                      ) : (
                        <VirksomhetFaseTag fase={form.watch(`vurderinger.${index}.fase`)} />
                      )
                    }
                    nestePeriodeFraDato={sluttdato(index)}
                    isLast={index === vedtatteVurderinger.length - 1}
                    vurdering={vurdering}
                    finnesFeil={finnesFeilForVurdering(index, errorList)}
                    readonly={formReadOnly}
                    onSlettVurdering={() => onSlettVurdering(index)}
                    // vilkåret er valgfritt, kan derfor slette vurderingen selv om det ikke finnes en tidligere vurdering
                    harTidligereVurderinger={true}
                    index={index}
                    initiellEkspandert={skalVæreInitiellEkspandert(vurdering.erNyVurdering, erAktivUtenAvbryt)}
                  >
                    {form.watch(`vurderinger.${index}.versjon`) === 'V0' && v0Vurdering(index) ? (
                      <EtableringEgenVirksomhetVurderingV0 vurdering={v0Vurdering(index)!} />
                    ) : (
                      <EtableringAvEgenVirksomhetFormInputNy form={form} readOnly={formReadOnly} index={index} />
                    )}
                  </NyVurderingExpandableCard>
                ))}
              </VStack>
            </Box>
          </Box>
        )}

        {form.formState.errors.root && <Alert variant={'error'}>{form.formState.errors.root.message}</Alert>}
      </VStack>
    </VilkårskortPeriodisert>
  );
};
