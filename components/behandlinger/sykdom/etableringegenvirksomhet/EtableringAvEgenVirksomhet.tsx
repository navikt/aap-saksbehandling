'use client';

import { VilkårskortPeriodisert } from 'components/vilkaarskort/vilkårskortperiodisert/VilkårskortPeriodisert';
import { Box, HStack, VStack } from '@navikt/ds-react';
import {
  NyVurderingExpandableCard,
  skalVæreInitiellEkspandert,
} from 'components/periodisering/nyvurderingexpandablecard/NyVurderingExpandableCard';
import { gyldigDatoEllerNull } from 'lib/validation/dateValidation';
import { finnesFeilForVurdering, hentFeilmeldingerForForm } from 'lib/utils/formerrors';
import { SubmitEventHandler } from 'react';
import {
  EtableringEgenVirksomhetGrunnlagResponse,
  EtableringEgenVirksomhetVurderingResponse,
  EtableringEierBrukerVirksomheten,
  MellomlagretVurdering,
  Periode,
  VurderingFormMeta,
} from 'lib/types/types';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { TextFieldWrapper } from 'components/form/textfieldwrapper/TextFieldWrapper';
import { useAccordionsSignal } from 'hooks/AccordionSignalHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { Behovstype, JaEllerNei } from 'lib/utils/form';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import {
  getDefaultValuesFromGrunnlag,
  getDefaultValuesFromMellomlagring,
  getRelevanteSvar,
  mapEtableringEgenVirksomhetVurderingTilDto,
  nyVurderingErOppfylt,
  tomEtableringAvEgenVirksomhetVurdering,
  validerEtableringsplanV0,
  vurderingV0ErOppfylt,
} from './etablering-av-egen-virksomhet-utils';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { getErOppfyltEllerIkkeStatus } from 'components/periodisering/VurderingStatusTag';
import { EtableringEgenVirksomhetTidligereVurderingNy } from 'components/behandlinger/sykdom/etableringegenvirksomhet/EtableringAvEgenVirksomhetTidligereVurderingNy';
import { TidligereVurderingExpandableCard } from 'components/periodisering/tidligerevurderingexpandablecard/TidligereVurderingExpandableCard';
import { addDays, parseISO } from 'date-fns';
import { IkkeVurderbarPeriode } from 'components/periodisering/IkkeVurderbarPeriode';
import { validerPeriodiserteVurderingerMotIkkeRelevantePerioder } from 'lib/utils/validering';
import { EksterneLenkerIVilkårskort } from 'components/vilkaarskort/eksternelenkerivilkårskort/EksterneLenkerIVilkårskort';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import { Buildings3Icon } from '@navikt/aksel-icons';
import { Alert } from 'components/alert/Alert';
import { EtableringAvEgenVirksomhetFormInput } from './EtableringAvEgenVirksomhetForm';
import { EtableringAvEgenVirksomhetFormInputNy } from './EtableringAvEgenVirksomhetFormNy';
import { EtableringEgenVirksomhetTidligereVurdering } from './EtableringAvEgenVirksomhetTidligereVurdering';
import styles from './EtableringAvEgenVirksomhet.module.css';
import { VirksomhetFaseTag } from './VirksomhetFaseTage';

export type EtableringFase = EtableringEgenVirksomhetVurderingResponse['fase'];

interface Props {
  behandlingVersjon: number;
  readOnly: boolean;
  grunnlag: EtableringEgenVirksomhetGrunnlagResponse;
  initialMellomlagretVurdering?: MellomlagretVurdering;
  innsendingVersjon: EtableringEgenVirksomhetVurderingResponse['versjon'];
}
export interface EtableringAvEgenVirksomhetVurderingForm extends VurderingFormMeta {
  opprinneligVersjon?: EtableringEgenVirksomhetVurderingResponse['versjon'];
  fraDato: string;
  begrunnelse: string;
  foreliggerEnNæringsfagligVurdering: JaEllerNei | undefined;
  erVirksomhetenNy: JaEllerNei | undefined;
  eierBrukerVirksomheten: EtableringEierBrukerVirksomheten;
  antasDetAtEtableringenFørerTilSelvforsørgelse: JaEllerNei | undefined;
  fase: EtableringFase | undefined;
  erRegistrertINødvendigeOffentligeRegister: JaEllerNei | undefined;
  jobberBrukerAktivMedVirksomheten: JaEllerNei | undefined;
  utviklingsperioder?: Periode[];
  oppstartsperioder?: Periode[];
}

export interface EtableringAvEgenVirksomhetForm {
  vurderinger: EtableringAvEgenVirksomhetVurderingForm[];
  virksomhetNavn: string | undefined;
}
export const EtableringAvEgenVirksomhet = ({
  readOnly,
  initialMellomlagretVurdering,
  grunnlag,
  behandlingVersjon,
  innsendingVersjon,
}: Props) => {
  const { behandlingsreferanse } = useParamsMedType();

  const { accordionsSignal, closeAllAccordions } = useAccordionsSignal();

  const { løsAvklaringsbehov, løsAvklaringsbehovIsLoading, løsAvklaringsbehovStatus, løsAvklaringsbehovError } =
    useLøsAvklaringsbehov('ETABLERING_EGEN_VIRKSOMHET');

  const brukerV1 = innsendingVersjon === 'V1';
  const grunnlagsverdier = getDefaultValuesFromGrunnlag(grunnlag, innsendingVersjon);
  const defaultValues = initialMellomlagretVurdering
    ? getDefaultValuesFromMellomlagring(initialMellomlagretVurdering.data, grunnlagsverdier)
    : grunnlagsverdier;

  const { visningActions, formReadOnly, visningModus, erAktivUtenAvbryt } = useVilkårskortVisning(
    readOnly,
    'ETABLERING_EGEN_VIRKSOMHET',
    initialMellomlagretVurdering
  );
  const umamiStartTidspunkt = useUmamiStartTidspunkt(visningModus);

  const form = useForm<EtableringAvEgenVirksomhetForm>({ defaultValues, shouldUnregister: !brukerV1 });
  const { fields: nyeVurderinger, append, remove } = useFieldArray({ control: form.control, name: 'vurderinger' });
  const skjemavurderinger = useWatch({ control: form.control, name: 'vurderinger' });

  const { slettMellomlagring, mellomlagretVurdering, nullstillMellomlagretVurdering } = useMellomlagring(
    Behovstype.ETABLERING_EGEN_VIRKSOMHET_KODE,
    initialMellomlagretVurdering,
    form
  );

  const erLagretVurdering = formReadOnly && !mellomlagretVurdering;

  const handleSubmit: SubmitEventHandler = (event) => {
    form.handleSubmit((data) => {
      const vurderinger = data.vurderinger ?? [];
      const feilIEtableringsplan = !brukerV1 && validerEtableringsplanV0(vurderinger);
      if (feilIEtableringsplan) {
        form.setError('root', { type: 'custom', message: feilIEtableringsplan });
        return;
      }
      const validering = validerPeriodiserteVurderingerMotIkkeRelevantePerioder({
        nyeVurderinger: vurderinger,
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
            løsningerForPerioder: vurderinger.map((vurdering, index) =>
              mapEtableringEgenVirksomhetVurderingTilDto(
                vurdering,
                data.virksomhetNavn ?? '',
                vurderinger[index + 1]?.fraDato,
                innsendingVersjon
              )
            ),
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
    form.reset(grunnlagsverdier);
  }

  function leggTilVurdering() {
    append(tomEtableringAvEgenVirksomhetVurdering());
  }

  function sluttdato(index: number): Date | null {
    const lagret = erLagretVurdering ? grunnlag.nyeVurderinger[index] : undefined;
    if (lagret) return lagret.tom ? addDays(parseISO(lagret.tom), 1) : null;

    const nesteFom = skjemavurderinger?.[index + 1]?.fraDato;
    return gyldigDatoEllerNull(nesteFom);
  }

  const vedtatteVurderinger = grunnlag.sisteVedtatteVurderinger;
  const førsteNyePeriodeFraDato =
    erLagretVurdering && grunnlag.nyeVurderinger[0]
      ? parseISO(grunnlag.nyeVurderinger[0].fom)
      : gyldigDatoEllerNull(skjemavurderinger?.[0]?.fraDato);
  const errorList = hentFeilmeldingerForForm(form.formState.errors);
  const harVedtattVirksomhetsnavn = vedtatteVurderinger.some((vurdering) => vurdering.virksomhetNavn.trim());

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
                  readOnly={formReadOnly || (brukerV1 && harVedtattVirksomhetsnavn)}
                  rules={{
                    required: brukerV1 && nyeVurderinger.length > 0 && 'Du må skrive inn navnet på virksomheten',
                  }}
                />
              </HStack>
            </Box>
            <Box padding="space-16">
              <VStack gap="space-2">
                {vedtatteVurderinger.map((vurdering) => (
                  <TidligereVurderingExpandableCard
                    key={vurdering.fom}
                    customTag={vurdering.versjon === 'V1' && <VirksomhetFaseTag fase={vurdering.fase} />}
                    fom={parseISO(vurdering.fom)}
                    tom={vurdering.tom != null ? parseISO(vurdering.tom) : null}
                    førsteNyePeriodeFraDato={førsteNyePeriodeFraDato}
                    vurderingStatus={getErOppfyltEllerIkkeStatus(vurdering.oppfylt)}
                    vurderingerMeta={vurdering.vurderingerMeta}
                  >
                    {vurdering.versjon === 'V0' ? (
                      <EtableringEgenVirksomhetTidligereVurdering vurdering={vurdering} />
                    ) : (
                      <EtableringEgenVirksomhetTidligereVurderingNy vurdering={vurdering} />
                    )}
                  </TidligereVurderingExpandableCard>
                ))}
                {nyeVurderinger.map((vurdering, index) => {
                  const lagret = erLagretVurdering ? grunnlag.nyeVurderinger[index] : undefined;
                  const iSkjema = skjemavurderinger?.[index];
                  const fase = lagret
                    ? lagret.versjon === 'V1'
                      ? lagret.fase
                      : undefined
                    : brukerV1
                      ? getRelevanteSvar(iSkjema).fase
                      : undefined;
                  return (
                    <NyVurderingExpandableCard
                      key={vurdering.id}
                      accordionsSignal={accordionsSignal}
                      fraDato={lagret ? parseISO(lagret.fom) : gyldigDatoEllerNull(iSkjema?.fraDato)}
                      vurderingStatus={getErOppfyltEllerIkkeStatus(
                        lagret
                          ? lagret.oppfylt
                          : brukerV1
                            ? nyVurderingErOppfylt(iSkjema)
                            : vurderingV0ErOppfylt(iSkjema)
                      )}
                      customTag={fase && <VirksomhetFaseTag fase={fase} />}
                      nestePeriodeFraDato={sluttdato(index)}
                      isLast={index === nyeVurderinger.length - 1}
                      vurdering={vurdering}
                      finnesFeil={finnesFeilForVurdering(index, errorList)}
                      readonly={formReadOnly}
                      onSlettVurdering={() => remove(index)}
                      // vilkåret er valgfritt, kan derfor slette vurderingen selv om det ikke finnes en tidligere vurdering
                      harTidligereVurderinger={true}
                      index={index}
                      initiellEkspandert={skalVæreInitiellEkspandert(vurdering.erNyVurdering, erAktivUtenAvbryt)}
                    >
                      {lagret?.versjon === 'V0' ? (
                        <EtableringEgenVirksomhetTidligereVurdering vurdering={lagret} />
                      ) : lagret?.versjon === 'V1' ? (
                        <EtableringEgenVirksomhetTidligereVurderingNy vurdering={lagret} />
                      ) : brukerV1 ? (
                        <EtableringAvEgenVirksomhetFormInputNy form={form} readOnly={formReadOnly} index={index} />
                      ) : (
                        <EtableringAvEgenVirksomhetFormInput
                          form={form}
                          readOnly={formReadOnly}
                          index={index}
                          grunnlag={grunnlag}
                        />
                      )}
                      {form.formState.errors.root && (
                        <Alert variant={'error'}>{form.formState.errors.root.message}</Alert>
                      )}
                    </NyVurderingExpandableCard>
                  );
                })}
              </VStack>
            </Box>
          </Box>
        )}
      </VStack>
    </VilkårskortPeriodisert>
  );
};
