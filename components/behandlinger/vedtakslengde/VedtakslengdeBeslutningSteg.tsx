'use client';

import { Radio, Tag, VStack } from '@navikt/ds-react';
import { addDays, isAfter, parse, parseISO } from 'date-fns';
import { useAccordionsSignal } from 'hooks/AccordionSignalHook';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import {
  MellomlagretVurdering,
  VedtakslengdeBeslutning,
  VedtakslengdeGrunnlag,
  VedtakslengdeVurderingDto,
  VurderingFormMeta,
} from 'lib/types/types';
import { formatDatoMedMånedsnavn, formaterDatoForBackend, formaterDatoForFrontend } from 'lib/utils/date';
import { Behovstype } from 'lib/utils/form';
import { finnesFeilForVurdering, hentFeilmeldingerForForm } from 'lib/utils/formerrors';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import { gyldigDatoEllerNull, validerDato } from 'lib/validation/dateValidation';
import React, { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import { Alert } from 'components/alert/Alert';
import { årsakAlternativer, årsakOversettelse } from 'components/behandlinger/vedtakslengde/årsakalternativer';
import { DateInputWrapper } from 'components/form/dateinputwrapper/DateInputWrapper';
import { RadioGroupWrapper } from 'components/form/radiogroupwrapper/RadioGroupWrapper';
import { SelectWrapper } from 'components/form/selectwrapper/SelectWrapper';
import { TextAreaWrapper } from 'components/form/textareawrapper/TextAreaWrapper';
import { VurderingStatus } from 'components/periodisering/VurderingStatusTag';
import { VedtakslengdeKort } from 'components/behandlinger/vedtakslengde/VedtakslengdeKort';
import { vedtakslengdeOverskrift } from 'components/behandlinger/vedtakslengde/vedtakslengdeTekst';
import {
  NyVurderingExpandableCard,
  skalVæreInitiellEkspandert,
} from 'components/periodisering/nyvurderingexpandablecard/NyVurderingExpandableCard';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { VilkårskortPeriodisert } from 'components/vilkaarskort/vilkårskortperiodisert/VilkårskortPeriodisert';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';

type Endring = 'FORLENGELSE' | 'BEHOLD';

interface VedtakslengdeVurderingForm extends VurderingFormMeta {
  manuellVurdering: boolean;
  erNyVurdering: boolean;
  behøverVurdering: boolean;
  /** Vises og brukes ikke, men den gamle visningen trenger den i utkastet når toggelen skrus av. */
  fraDato: string;
  sluttdato: string;
  begrunnelse: string;
  årsak: string;
  endring: Endring;
}

interface VedtakslengdeForm {
  vurderinger: VedtakslengdeVurderingForm[];
}

interface Props {
  grunnlag: VedtakslengdeGrunnlag;
  behandlingVersjon: number;
  readOnly: boolean;
  initialMellomlagretVurdering?: MellomlagretVurdering;
  erVedtakslengdeManuelt: boolean;
}

const MANGLER_VURDERING = 'Du må vurdere vedtakslengden';

export const VedtakslengdeBeslutningSteg = ({
  grunnlag,
  behandlingVersjon,
  readOnly,
  initialMellomlagretVurdering,
  erVedtakslengdeManuelt,
}: Props) => {
  const { behandlingsreferanse } = useParamsMedType();

  const { løsAvklaringsbehov, løsAvklaringsbehovIsLoading, løsAvklaringsbehovStatus, løsAvklaringsbehovError } =
    useLøsAvklaringsbehov('FASTSETT_VEDTAKSLENGDE');

  const { accordionsSignal, closeAllAccordions } = useAccordionsSignal();

  const { visningModus, visningActions, formReadOnly, erAktivUtenAvbryt } = useVilkårskortVisning(
    readOnly,
    'FASTSETT_VEDTAKSLENGDE',
    initialMellomlagretVurdering
  );
  const umamiStartTidspunkt = useUmamiStartTidspunkt(visningModus);

  const { vedtattSluttdato, vedtatte, nye } = grunnlag.beslutninger ?? { vedtatte: [], nye: [] };
  const automatiskeVurderinger = nye.filter((v) => !v.manuellVurdering);
  const kanBeholde = vedtattSluttdato != null && automatiskeVurderinger.length === 0;
  const måVurdereManuelt = erVedtakslengdeManuelt && automatiskeVurderinger.length === 0;
  // En ny sluttdato må være senere enn både den vedtatte og en ny automatisk
  const minsteSluttdato = [vedtattSluttdato, ...automatiskeVurderinger.map((v) => v.sluttdato)]
    .filter((dato) => dato != null)
    .toSorted()
    .at(-1);

  const fraDato = formaterDatoForFrontend(
    vedtattSluttdato ? addDays(parseISO(vedtattSluttdato), 1) : parseISO(grunnlag.kanVurderes[0].fom)
  );

  const tomVurdering = (): VedtakslengdeVurderingForm => ({
    fraDato,
    begrunnelse: '',
    årsak: '',
    sluttdato: '',
    erNyVurdering: true,
    behøverVurdering: false,
    manuellVurdering: true,
    endring: 'FORLENGELSE',
  });

  function getDefaultValuesFromGrunnlag(): VedtakslengdeForm {
    const lagrede: VedtakslengdeVurderingForm[] = nye
      .filter((v) => v.manuellVurdering)
      .map((v) => ({
        ...tomVurdering(),
        begrunnelse: v.begrunnelse,
        årsak: v.årsaker[0], // Antar kun én årsak for manuelle vurderinger
        sluttdato: formaterDatoForFrontend(v.sluttdato),
        erNyVurdering: false,
        endring: kanBeholde && v.endring === 'BEHOLDT' ? 'BEHOLD' : 'FORLENGELSE',
        vurderingerMeta: v.vurderingerMeta,
      }));

    if (lagrede.length === 0 && måVurdereManuelt && !readOnly) {
      return { vurderinger: [tomVurdering()] };
    }

    return { vurderinger: lagrede };
  }

  function getDefaultValuesFromMellomlagring(data: string): VedtakslengdeForm {
    const utkast: VedtakslengdeForm = JSON.parse(data);

    return {
      vurderinger: utkast.vurderinger.map((vurdering) => {
        if (vurdering.endring !== 'BEHOLD') return vurdering;

        // Grunnlaget kan ha endret seg etter at utkastet ble lagret
        return kanBeholde
          ? { ...vurdering, sluttdato: formaterDatoForFrontend(vedtattSluttdato) }
          : { ...vurdering, endring: 'FORLENGELSE' };
      }),
    };
  }

  const [manglerVurdering, setManglerVurdering] = useState(false);

  const defaultValues: VedtakslengdeForm = initialMellomlagretVurdering
    ? getDefaultValuesFromMellomlagring(initialMellomlagretVurdering.data)
    : getDefaultValuesFromGrunnlag();

  const form = useForm<VedtakslengdeForm>({
    defaultValues,
    reValidateMode: 'onChange',
  });

  const { slettMellomlagring, mellomlagretVurdering, nullstillMellomlagretVurdering } = useMellomlagring(
    Behovstype.FASTSETT_VEDTAKSLENGDE,
    initialMellomlagretVurdering,
    form
  );

  const {
    fields: vurderingerFields,
    append,
    remove,
  } = useFieldArray({
    control: form.control,
    name: 'vurderinger',
  });

  const harManuellVurdering = vurderingerFields.some((v) => v.manuellVurdering);
  const errorList = [
    ...hentFeilmeldingerForForm(form.formState.errors),
    // Det finnes ikke noe felt å lenke til når kortet er fjernet, så feilen lenker til steget
    ...(manglerVurdering ? [{ name: 'FASTSETT_VEDTAKSLENGDE', message: MANGLER_VURDERING }] : []),
  ];

  function onAddVurdering() {
    setManglerVurdering(false);
    append(tomVurdering());
  }

  function resetSkjema() {
    setManglerVurdering(false);
    form.reset(getDefaultValuesFromGrunnlag());
  }

  function onEndringValgt(index: number, endring: Endring) {
    form.clearErrors(`vurderinger.${index}.sluttdato`);
    form.setValue(
      `vurderinger.${index}.sluttdato`,
      endring === 'BEHOLD' && vedtattSluttdato ? formaterDatoForFrontend(vedtattSluttdato) : '',
      { shouldDirty: true }
    );
  }

  function validerSluttdato(value: string) {
    const formatfeil = validerDato(value);
    if (formatfeil) return formatfeil;

    if (minsteSluttdato && !isAfter(parse(value, 'dd.MM.yyyy', new Date()), parseISO(minsteSluttdato))) {
      const feil = `Sluttdatoen må være senere enn ${formaterDatoForFrontend(minsteSluttdato)}.`;
      return kanBeholde ? `${feil} Velg «Behold sluttdato» hvis datoen ikke skal endres.` : feil;
    }
  }

  function overskriftNyVurdering(sluttdato: string | undefined): string {
    const dato = validerDato(sluttdato) === undefined ? gyldigDatoEllerNull(sluttdato) : null;
    if (!dato) return 'Ny vurdering';

    return formaterDatoForBackend(dato) === vedtattSluttdato
      ? `Ny vurdering: sluttdato ${formatDatoMedMånedsnavn(dato)} beholdes`
      : `Ny vurdering: forlenges til og med ${formatDatoMedMånedsnavn(dato)}`;
  }

  function onSubmit(data: VedtakslengdeForm) {
    const manuelleVurderinger = data.vurderinger.filter((v) => v.manuellVurdering);

    if (måVurdereManuelt && manuelleVurderinger.length === 0) {
      setManglerVurdering(true);
      return;
    }

    const løsning = {
      behandlingVersjon: behandlingVersjon,
      referanse: behandlingsreferanse,
      behov: {
        behovstype: Behovstype.FASTSETT_VEDTAKSLENGDE as const,
        løsningerForPerioder: manuelleVurderinger.map((vurdering) => {
          const sluttdato =
            vurdering.endring === 'BEHOLD' && vedtattSluttdato
              ? vedtattSluttdato
              : formaterDatoForBackend(parse(vurdering.sluttdato, 'dd.MM.yyyy', new Date()));
          return {
            // Backend krever fom, men leser bare sluttdato. fom og tom fjernes når typene ikke lenger har dem.
            fom: sluttdato,
            tom: sluttdato,
            begrunnelse: vurdering.begrunnelse,
            årsaker: vurdering.årsak ? [vurdering.årsak] : undefined,
            sluttdato: sluttdato,
          } as VedtakslengdeVurderingDto;
        }),
      },
    };

    løsAvklaringsbehov(løsning, () => {
      loggUmamiVarighet('STEG_VEDTAKSLENGDE_VARIGHET', umamiStartTidspunkt, Date.now());
      closeAllAccordions();
      visningActions.onBekreftClick();
      nullstillMellomlagretVurdering();
    });
  }

  return (
    <VilkårskortPeriodisert
      heading={'§ 6 i AAP forskriften. Vedtaksperiode'}
      steg={'FASTSETT_VEDTAKSLENGDE'}
      vilkårTilhørerNavKontor={false}
      onSubmit={form.handleSubmit(onSubmit)}
      status={løsAvklaringsbehovStatus}
      isLoading={løsAvklaringsbehovIsLoading}
      løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
      onDeleteMellomlagringClick={() => slettMellomlagring(resetSkjema)}
      mellomlagretVurdering={mellomlagretVurdering}
      visningModus={visningModus}
      visningActions={visningActions}
      onLeggTilVurdering={!harManuellVurdering ? onAddVurdering : undefined}
      errorList={errorList}
      formReset={resetSkjema}
    >
      {erVedtakslengdeManuelt && (
        <Alert variant={'info'} style={{ marginBottom: '1rem' }}>
          Brukeren har stans eller opphør etterfulgt av løpende rettighet fram i tid. Vedtaksperioden må vurderes
          manuelt.
        </Alert>
      )}

      {vedtattSluttdato && (
        <VStack paddingBlock={'space-0 space-16'}>
          <SpørsmålOgSvar spørsmål={'Vedtatt sluttdato'} svar={formatDatoMedMånedsnavn(vedtattSluttdato)} />
        </VStack>
      )}

      {vedtatte.map((beslutning, index) => (
        <BeslutningKort key={`vedtatt-${index}`} beslutning={beslutning} />
      ))}
      {automatiskeVurderinger.map((beslutning, index) => (
        <BeslutningKort
          key={`ny-automatisk-${index}`}
          beslutning={beslutning}
          customTag={
            harManuellVurdering ? (
              <Tag size="xsmall" data-color="neutral" variant="moderate">
                Erstattet av manuell vurdering
              </Tag>
            ) : undefined
          }
        />
      ))}
      {vurderingerFields.map((vurdering, index) => (
        <NyVurderingExpandableCard
          key={vurdering.id}
          initiellEkspandert={skalVæreInitiellEkspandert(vurdering.erNyVurdering, erAktivUtenAvbryt)}
          overskrift={overskriftNyVurdering(form.watch(`vurderinger.${index}.sluttdato`))}
          fraDato={null}
          nestePeriodeFraDato={null}
          isLast={true}
          finnesFeil={finnesFeilForVurdering(index, errorList)}
          vurderingStatus={vurdering.erNyVurdering ? undefined : VurderingStatus.VedtaksperiodeManueltSatt}
          vurdering={vurdering}
          readonly={formReadOnly}
          onSlettVurdering={() => remove(index)}
          harTidligereVurderinger={vedtatte.length > 0 || automatiskeVurderinger.length > 0 || index > 0}
          index={index}
          accordionsSignal={accordionsSignal}
        >
          <VStack gap={'space-16'}>
            <RadioGroupWrapper
              label={'Ønsket endring'}
              control={form.control}
              name={`vurderinger.${index}.endring`}
              readOnly={formReadOnly}
              rules={{
                required: 'Feltet er påkrevet',
              }}
              onChangeCustom={(event) => onEndringValgt(index, (event.target as HTMLInputElement).value as Endring)}
              horisontal
            >
              <Radio value={'FORLENGELSE'}>Forleng vedtak</Radio>
              {kanBeholde && <Radio value={'BEHOLD'}>Behold sluttdato</Radio>}
            </RadioGroupWrapper>

            {form.watch(`vurderinger.${index}.endring`) !== 'BEHOLD' && (
              <DateInputWrapper
                name={`vurderinger.${index}.sluttdato`}
                control={form.control}
                label={'Sett ny sluttdato for vedtaksperiode'}
                description={
                  minsteSluttdato
                    ? `Sluttdatoen må være senere enn ${formaterDatoForFrontend(minsteSluttdato)}`
                    : undefined
                }
                rules={{
                  required: 'Du må oppgi en sluttdato',
                  // Reglene blir liggende når feltet skjules, så de må hoppe over «Behold sluttdato»
                  validate: (value, skjema) =>
                    skjema.vurderinger[index]?.endring === 'BEHOLD' || validerSluttdato(value as string),
                }}
                readOnly={formReadOnly}
              />
            )}

            <TextAreaWrapper
              name={`vurderinger.${index}.begrunnelse`}
              control={form.control}
              label={'Begrunnelse for endring av vedtakslengde'}
              rules={{
                required: 'Du må gi en begrunnelse',
              }}
              readOnly={formReadOnly}
            />
            <SelectWrapper
              name={`vurderinger.${index}.årsak`}
              control={form.control}
              label={'Årsak til vedtaksperiode'}
              rules={{ required: 'Du må velge en årsak' }}
              readOnly={formReadOnly}
            >
              <option value="">Velg årsak</option>
              {årsakAlternativer.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectWrapper>
          </VStack>
        </NyVurderingExpandableCard>
      ))}
    </VilkårskortPeriodisert>
  );
};

const BeslutningKort = ({
  beslutning,
  customTag,
}: {
  beslutning: VedtakslengdeBeslutning;
  customTag?: React.ReactNode;
}) => (
  <VedtakslengdeKort
    overskrift={vedtakslengdeOverskrift(beslutning.endring, beslutning.sluttdato)}
    vurderingStatus={
      beslutning.manuellVurdering ? VurderingStatus.VedtaksperiodeManueltSatt : VurderingStatus.VedtaksperiodeAutomatisk
    }
    vurderingerMeta={beslutning.vurderingerMeta}
    customTag={customTag}
  >
    <VStack gap={'space-8'}>
      <SpørsmålOgSvar spørsmål={'Sluttdato'} svar={formaterDatoForFrontend(beslutning.sluttdato)} />
      {beslutning.forrigeSluttdato && (
        <SpørsmålOgSvar spørsmål={'Tidligere sluttdato'} svar={formaterDatoForFrontend(beslutning.forrigeSluttdato)} />
      )}
      <SpørsmålOgSvar spørsmål={'Begrunnelse'} svar={beslutning.begrunnelse} />
      <SpørsmålOgSvar
        spørsmål={'Årsaker'}
        svar={beslutning.årsaker.map((årsak) => årsakOversettelse[årsak]).join(', ')}
      />
    </VStack>
  </VedtakslengdeKort>
);
