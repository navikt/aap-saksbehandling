'use client';

import { AutomatiskDelvurdering } from 'components/behandlinger/lovvalg-og-forutgaaende/AutomatiskDelvurdering';
import { parseISO } from 'date-fns';
import { useAccordionsSignal } from 'hooks/AccordionSignalHook';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import { LøsningerForPerioder } from 'lib/types/løsningerforperioder';
import {
  BeregningTidspunktGrunnlag,
  MellomlagretVurdering,
  PeriodisertForutgåendeMedlemskapGrunnlag,
} from 'lib/types/types';
import { parseDatoFraDatePicker } from 'lib/utils/date';
import { Behovstype } from 'lib/utils/form';
import { finnesFeilForVurdering, hentFeilmeldingerForForm } from 'lib/utils/formerrors';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import { validerPeriodiserteVurderingerRekkefølge } from 'lib/utils/validering';
import { gyldigDatoEllerNull } from 'lib/validation/dateValidation';
import { useFieldArray, useForm } from 'react-hook-form';

import { ForutgåendeMedlemskapFormInput } from 'components/behandlinger/forutgåendemedlemskap/manuellvurderingperiodisert/ForutgåendeMedlemskapFormInput';
import { ForutgåendeMedlemskapTidligereVurdering } from 'components/behandlinger/forutgåendemedlemskap/manuellvurderingperiodisert/ForutgåendeMedlemskapTidligereVurdering';
import {
  erNyVurderingOppfylt,
  getDefaultValuesFromGrunnlag,
  hentPeriodiserteVerdierFraMellomlagretVurdering,
  mapFormTilDto,
} from 'components/behandlinger/forutgåendemedlemskap/manuellvurderingperiodisert/forutgåendemedlemskap-utils';
import { ForutgåendeMedlemskapVurderingForm } from 'components/behandlinger/forutgåendemedlemskap/manuellvurderingperiodisert/types';
import { getErOppfyltEllerIkkeStatus } from 'components/periodisering/VurderingStatusTag';
import {
  NyVurderingExpandableCard,
  skalVæreInitiellEkspandert,
} from 'components/periodisering/nyvurderingexpandablecard/NyVurderingExpandableCard';
import { TidligereVurderingExpandableCard } from 'components/periodisering/tidligerevurderingexpandablecard/TidligereVurderingExpandableCard';
import { VilkårskortPeriodisert } from 'components/vilkaarskort/vilkårskortperiodisert/VilkårskortPeriodisert';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';

interface Props {
  behandlingVersjon: number;
  readOnly: boolean;
  grunnlag: PeriodisertForutgåendeMedlemskapGrunnlag;
  overstyring: boolean;
  initialMellomlagretVurdering?: MellomlagretVurdering;
  behovstype: Behovstype.AVKLAR_FORUTGÅENDE_MEDLEMSKAP | Behovstype.MANUELL_OVERSTYRING_MEDLEMSKAP;
  beregningstidspunktGrunnlag?: BeregningTidspunktGrunnlag;
}

export const ForutgåendeMedlemskapPeriodisert = ({
  grunnlag,
  readOnly,
  behandlingVersjon,
  overstyring,
  initialMellomlagretVurdering,
  behovstype,
  beregningstidspunktGrunnlag,
}: Props) => {
  const { behandlingsreferanse } = useParamsMedType();
  const {
    løsPeriodisertAvklaringsbehov,
    løsAvklaringsbehovStatus,
    løsAvklaringsbehovError,
    løsAvklaringsbehovIsLoading,
  } = useLøsAvklaringsbehov('VURDER_MEDLEMSKAP');

  const { visningActions, formReadOnly, visningModus, erAktivUtenAvbryt } = useVilkårskortVisning(
    readOnly,
    'VURDER_MEDLEMSKAP',
    initialMellomlagretVurdering
  );
  const umamiStartTidspunkt = useUmamiStartTidspunkt(visningModus);

  const { accordionsSignal, closeAllAccordions } = useAccordionsSignal();

  const defaultValues = initialMellomlagretVurdering
    ? hentPeriodiserteVerdierFraMellomlagretVurdering(initialMellomlagretVurdering, grunnlag)
    : getDefaultValuesFromGrunnlag(grunnlag);

  const form = useForm<ForutgåendeMedlemskapVurderingForm>({
    defaultValues,
    reValidateMode: 'onChange',
    shouldUnregister: true,
  });

  const { fields: vurderingerFields, append, remove } = useFieldArray({ control: form.control, name: 'vurderinger' });

  function onAddPeriode() {
    append({
      behøverVurdering: false,
      begrunnelse: '',
      fraDato: '',
      erNyVurdering: true,
    });
  }

  const { slettMellomlagring, mellomlagretVurdering, nullstillMellomlagretVurdering } = useMellomlagring(
    Behovstype.AVKLAR_FORUTGÅENDE_MEDLEMSKAP,
    initialMellomlagretVurdering,
    form
  );

  function onSubmit(data: ForutgåendeMedlemskapVurderingForm) {
    const erPerioderGyldige = validerPeriodiserteVurderingerRekkefølge({
      form,
      nyeVurderinger: data.vurderinger,
      grunnlag,
      tidligsteDatoMåMatcheMedRettighetsperiode: false,
    });
    if (!erPerioderGyldige) {
      return;
    }
    const losning: LøsningerForPerioder = {
      behandlingVersjon: behandlingVersjon,
      referanse: behandlingsreferanse,

      behov: {
        behovstype: behovstype,
        løsningerForPerioder: data.vurderinger.map((periode, index) => {
          const isLast = index === data.vurderinger.length - 1;
          const tilDato = isLast ? undefined : data.vurderinger[index + 1].fraDato;
          return mapFormTilDto(periode, tilDato);
        }),
      },
    };

    løsPeriodisertAvklaringsbehov(losning, () => {
      loggUmamiVarighet('STEG_FORUTGÅENDE_MEDLEMSKAP_VARIGHET', umamiStartTidspunkt, Date.now());
      closeAllAccordions();
      visningActions.onBekreftClick();
      nullstillMellomlagretVurdering();
    });
  }

  const heading = overstyring ? 'Overstyring av § 11-2 Forutgående medlemskap' : '§ 11-2 Forutgående medlemskap';

  const tidligereVurderinger = grunnlag?.sisteVedtatteVurderinger ?? [];
  const vedtatteVurderinger = grunnlag?.sisteVedtatteVurderinger ?? [];
  const foersteNyePeriode = vurderingerFields.length > 0 ? form.watch('vurderinger.0.fraDato') : null;
  const errorList = hentFeilmeldingerForForm(form.formState.errors);

  return (
    <VilkårskortPeriodisert
      heading={heading}
      steg={'VURDER_MEDLEMSKAP'}
      onSubmit={form.handleSubmit(onSubmit)}
      isLoading={løsAvklaringsbehovIsLoading}
      status={løsAvklaringsbehovStatus}
      løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
      vilkårTilhørerNavKontor={false}
      mellomlagretVurdering={mellomlagretVurdering}
      onDeleteMellomlagringClick={() => slettMellomlagring(() => form.reset(getDefaultValuesFromGrunnlag(grunnlag)))}
      visningModus={visningModus}
      visningActions={visningActions}
      onLeggTilVurdering={onAddPeriode}
      errorList={errorList}
      formReset={() => form.reset(getDefaultValuesFromGrunnlag(grunnlag))}
    >
      {vedtatteVurderinger.map((vurdering) => (
        <TidligereVurderingExpandableCard
          key={crypto.randomUUID()}
          fom={parseISO(vurdering.fom)}
          tom={vurdering.tom != null ? parseISO(vurdering.tom) : null}
          førsteNyePeriodeFraDato={foersteNyePeriode != null ? parseDatoFraDatePicker(foersteNyePeriode) : null}
          vurderingStatus={getErOppfyltEllerIkkeStatus(
            vurdering.harForutgåendeMedlemskap ||
              vurdering.varMedlemMedNedsattArbeidsevne === true ||
              vurdering.medlemMedUnntakAvMaksFemAar === true
          )}
          vurderingerMeta={vurdering.vurderingerMeta}
        >
          <ForutgåendeMedlemskapTidligereVurdering vurdering={vurdering} />
        </TidligereVurderingExpandableCard>
      ))}

      {vurderingerFields.map((vurdering, index) => (
        <NyVurderingExpandableCard
          key={vurdering.id}
          accordionsSignal={accordionsSignal}
          fraDato={gyldigDatoEllerNull(form.watch(`vurderinger.${index}.fraDato`))}
          nestePeriodeFraDato={gyldigDatoEllerNull(form.watch(`vurderinger.${index + 1}.fraDato`))}
          isLast={index === vurderingerFields.length - 1}
          vurderingStatus={getErOppfyltEllerIkkeStatus(
            erNyVurderingOppfylt(
              form.watch(`vurderinger.${index}.harForutgåendeMedlemskap`),
              form.watch(`vurderinger.${index}.unntaksvilkår`)
            )
          )}
          vurdering={vurdering}
          finnesFeil={finnesFeilForVurdering(index, errorList)}
          readonly={formReadOnly}
          onSlettVurdering={() => remove(index)}
          harTidligereVurderinger={tidligereVurderinger.length > 0}
          index={index}
          initiellEkspandert={skalVæreInitiellEkspandert(vurdering.erNyVurdering, erAktivUtenAvbryt)}
        >
          <ForutgåendeMedlemskapFormInput
            form={form}
            beregningstidspunktGrunnlag={beregningstidspunktGrunnlag}
            readOnly={formReadOnly}
            index={index}
            harTidligereVurderinger={tidligereVurderinger.length !== 0}
          />
          {formReadOnly && <AutomatiskDelvurdering delvurdering={vurdering.delvurderinger} />}
        </NyVurderingExpandableCard>
      ))}
    </VilkårskortPeriodisert>
  );
};
