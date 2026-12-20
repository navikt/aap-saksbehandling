'use client';

import { Radio, VStack } from '@navikt/ds-react';
import { DateInputWrapper } from 'components/form/dateinputwrapper/DateInputWrapper';
import { validerDato } from 'lib/validation/dateValidation';
import { TextAreaWrapper } from 'components/form/textareawrapper/TextAreaWrapper';
import { RadioGroupJaNei } from 'components/form/radiogroupjanei/RadioGroupJaNei';
import { UseFormReturn, useWatch } from 'react-hook-form';
import { RadioGroupWrapper } from 'components/form/radiogroupwrapper/RadioGroupWrapper';
import { EtableringAvEgenVirksomhetForm } from './EtableringAvEgenVirksomhet';
import { JaEllerNei } from 'lib/utils/form';
import { EtableringEierBrukerVirksomheten, lagEnumObjektFraUnionType } from 'lib/types/types';
import { useEffect } from 'react';
import { getRelevanteSvar, nyVurderingErOppfylt } from './etablering-av-egen-virksomhet-utils';
import styles from './EtableringAvEgenVirksomhet.module.css';
import { Alert } from '../../../alert/Alert';

const EierBrukerVirsomheten = lagEnumObjektFraUnionType<NonNullable<EtableringEierBrukerVirksomheten>>({
  EIER_MINST_50_PROSENT: 'EIER_MINST_50_PROSENT',
  EIER_MINST_50_PROSENT_MED_FLER: 'EIER_MINST_50_PROSENT_MED_FLER',
  NEI: 'NEI',
});

type Props = {
  form: UseFormReturn<EtableringAvEgenVirksomhetForm>;
  readOnly: boolean;
  index: number;
};
export const EtableringAvEgenVirksomhetFormInputNy = ({ index, form, readOnly }: Props) => {
  useEffect(() => {
    form.clearErrors(`vurderinger`);
  }, [form]);

  const vurdering = useWatch({ control: form.control, name: `vurderinger.${index}` });
  const svar = getRelevanteSvar(vurdering);
  const erV0 = vurdering?.opprinneligVersjon === 'V0';
  const visLagredeSvar = erV0 && svar.jobberBrukerAktivMedVirksomheten == null;
  const valgtFase = visLagredeSvar ? vurdering.fase : svar.fase;
  const lagredeSvarErSkrivebeskyttet = readOnly || visLagredeSvar;
  return (
    <VStack gap={'space-16'}>
      <DateInputWrapper
        name={`vurderinger.${index}.fraDato`}
        label="Vurderingen gjelder fra"
        control={form.control}
        rules={{
          required: 'Vennligst velg en dato for når vurderingen gjelder fra',
          validate: (value) => validerDato(value as string),
        }}
        readOnly={readOnly}
      />
      <TextAreaWrapper
        name={`vurderinger.${index}.begrunnelse`}
        control={form.control}
        label={'Vilkårsvurdering'}
        rules={{
          required: 'Du må gi en begrunnelse for vurderingen',
        }}
        readOnly={readOnly}
      />
      <RadioGroupJaNei
        name={`vurderinger.${index}.jobberBrukerAktivMedVirksomheten`}
        control={form.control}
        label={'Jobber bruker aktivt med å etablere virksomheten?'}
        description={
          visLagredeSvar
            ? 'Dette spørsmålet mangler svar i den lagrede vurderingen. Svarer du ja, kan du endre de lagrede svarene.'
            : undefined
        }
        horisontal={true}
        rules={{ required: 'Du må svare på om bruker jobber aktivt med å etablere virksomheten' }}
        readOnly={readOnly}
      />
      {(svar.jobberBrukerAktivMedVirksomheten === JaEllerNei.Ja ||
        (visLagredeSvar && vurdering.foreliggerEnNæringsfagligVurdering != null)) && (
        <RadioGroupJaNei
          name={`vurderinger.${index}.foreliggerEnNæringsfagligVurdering`}
          control={form.control}
          label={'Foreligger det en næringsfaglig vurdering?'}
          horisontal={true}
          rules={{ required: 'Du må svare på om det foreligger en næringsfaglig vurdering' }}
          readOnly={lagredeSvarErSkrivebeskyttet}
        />
      )}
      {(svar.foreliggerEnNæringsfagligVurdering === JaEllerNei.Ja ||
        (visLagredeSvar && vurdering.erVirksomhetenNy != null)) && (
        <RadioGroupJaNei
          name={`vurderinger.${index}.erVirksomhetenNy`}
          control={form.control}
          label={'Er virksomheten ny?'}
          horisontal={true}
          rules={{ required: 'Du må svare på om virksomheten er ny' }}
          readOnly={lagredeSvarErSkrivebeskyttet}
        />
      )}
      {(svar.erVirksomhetenNy === JaEllerNei.Ja || (visLagredeSvar && vurdering.eierBrukerVirksomheten != null)) && (
        <RadioGroupWrapper
          name={`vurderinger.${index}.eierBrukerVirksomheten`}
          control={form.control}
          label={'Eier bruker virksomheten?'}
          rules={{ required: 'Du må svare på om bruker eier virksomheten' }}
          readOnly={lagredeSvarErSkrivebeskyttet}
        >
          <Radio value={EierBrukerVirsomheten.EIER_MINST_50_PROSENT}>Ja, bruker eier minst 50% av virksomheten</Radio>
          <Radio value={EierBrukerVirsomheten.EIER_MINST_50_PROSENT_MED_FLER}>
            Ja, bruker eier minst 50% av virksomheten sammen med andre AAP og/eller dagpengemottakere
          </Radio>
          <Radio value={EierBrukerVirsomheten.NEI}>Nei</Radio>
        </RadioGroupWrapper>
      )}
      {(svar.eierVirksomheten ||
        (visLagredeSvar && vurdering.antasDetAtEtableringenFørerTilSelvforsørgelse != null)) && (
        <RadioGroupJaNei
          name={`vurderinger.${index}.antasDetAtEtableringenFørerTilSelvforsørgelse`}
          control={form.control}
          label={'Antas det at etablering av virksomheten vil føre til at bruker blir selvforsørget?'}
          horisontal={true}
          rules={{ required: 'Du må svare på om det antas at etablering vil føre til at bruker blir selvforsørget' }}
          readOnly={lagredeSvarErSkrivebeskyttet}
        />
      )}

      {(svar.antasDetAtEtableringenFørerTilSelvforsørgelse === JaEllerNei.Ja ||
        (visLagredeSvar && valgtFase != null)) && (
        <RadioGroupWrapper
          name={`vurderinger.${index}.fase`}
          control={form.control}
          label={'Hvilken fase er virksomheten i?'}
          rules={{ required: 'Virksomheten må enten være i utviklings- eller oppstartsfase' }}
          readOnly={lagredeSvarErSkrivebeskyttet}
        >
          <Radio description={'Maks varighet: 6 måneder'} value={'UTVIKLING'}>
            Utviklingsfase
          </Radio>
          <Radio description={'Maks varighet: 3 måneder'} value={'OPPSTART'}>
            Oppstartsfase
          </Radio>
        </RadioGroupWrapper>
      )}

      {valgtFase === 'OPPSTART' && (
        <RadioGroupJaNei
          name={`vurderinger.${index}.erRegistrertINødvendigeOffentligeRegister`}
          control={form.control}
          label={'Er det dokumentert at virksomheten er registrert i de nødvendige offentlige registrene?'}
          description={
            erV0 && vurdering.erRegistrertINødvendigeOffentligeRegister == null
              ? 'Dette spørsmålet mangler svar. Det gjelder Enhetsregisteret og Merverdiavgiftsregisteret.'
              : 'Enhetsregisteret og merverdiavgiftsregisteret'
          }
          horisontal={true}
          rules={{
            required: !visLagredeSvar && 'Du må svare på om virksomheten er registrert i offentlige registre',
          }}
          readOnly={readOnly}
        />
      )}

      {svar.fase != null && (
        <Alert variant={'warning'} className={styles.maksBredde}>
          {
            'Sluttdatoen settes automatisk basert på maksimal varighet for fasen bedriften er i, minus tiden som allerede er brukt. Ønsker du å sette en tidligere sluttdato, må du velge «Legg til ny vurdering».'
          }
        </Alert>
      )}

      {nyVurderingErOppfylt(vurdering) && (
        <Alert variant={'info'} className={styles.maksBredde}>
          {
            'Husk å opprette aktivitetskort for den aktuelle etableringsfasen i aktivitetsplanen og fastsett oppfølgingspunkter i dialogen/samtalereferat. Når brukeren går over på ordinær AAP skal du revurdere §§ 11-5 og 11-6'
          }
        </Alert>
      )}
    </VStack>
  );
};
