'use client';

import { HStack, Link, Tag, VStack } from '@navikt/ds-react';
import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { FormField, ValuePair } from 'components/form/FormField';
import { useConfigForm } from 'components/form/FormHook';
import { SendtTilbakeVarsel } from 'components/unntaksvurdering/SendtTilbakeVarsel';
import { UnntaksvurderingKort, useUnntaksvurderingVisning } from 'components/unntaksvurdering/UnntaksvurderingKort';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getJaNeiEllerUndefined, JaEllerNei, JaEllerNeiOptions } from 'lib/postmottakForm';
import { BegrunnelseTilBrev, VilkarGrunnlag, Vurdering1112 } from 'lib/types/unntaksvurderingTypes';
import { unntaksvurderingLagreVilkarClient } from 'lib/unntaksvurderingClientApi';
import { isError } from 'lib/utils/api';
import { formaterDatoForFrontend, parseDatoFraDatePicker } from 'lib/utils/date';
import { utledVilkarStatus } from 'components/unntaksvurdering/vilkarStatus';
import { VurderingStatusTag } from 'components/periodisering/VurderingStatusTag';
import { exhaustiveCheck } from 'lib/utils/typescript';
import { validerDato } from 'lib/validation/dateValidation';

interface FormFields {
  vilkårsvurdering: string;
  erIArbeid: JaEllerNei;
  erNærVedÅØkeArbeidsevnen: JaEllerNei;
  erNærVedÅKommeIArbeid: JaEllerNei;
  deltarPåOpplæringstiltak: JaEllerNei;
  opplæringstiltakSluttdato: string;
  begrunnelseTilBrev: BegrunnelseTilBrev | '';
  brevtekst: string;
}

interface Props {
  vurdering1112: Vurdering1112;
  grunnlag: VilkarGrunnlag;
  kanVurdere: boolean;
}

const alleBegrunnelserTilBrev: BegrunnelseTilBrev[] = [
  'ER_I_ARBEID_OG_SKAL_ØKE',
  'NÆR_Å_SKAFFE_ARBEID',
  'OPPLÆRINGSTILTAK',
  'ER_IKKE_NÆR_ARBEID',
  'ANNET',
];

function mapBegrunnelseTilBrevTilTekst(begrunnelse: BegrunnelseTilBrev): string {
  switch (begrunnelse) {
    case 'ER_I_ARBEID_OG_SKAL_ØKE':
      return 'Er i arbeid og skal øke';
    case 'NÆR_Å_SKAFFE_ARBEID':
      return 'Nær å skaffe arbeid';
    case 'OPPLÆRINGSTILTAK':
      return 'Opplæringstiltak';
    case 'ER_IKKE_NÆR_ARBEID':
      return 'Er ikke nær arbeid';
    case 'ANNET':
      return 'Annet';
  }
  exhaustiveCheck(begrunnelse);
}

const begrunnelseTilBrevOptions: ValuePair[] = [
  { label: '', value: '' },
  ...alleBegrunnelserTilBrev.map((value) => ({ label: mapBegrunnelseTilBrevTilTekst(value), value })),
];

const påkrevdJaNei = { required: 'Velg ja eller nei.' };

// Skjulte felt beholder verdien sin i skjemaet, så valideringen må vite om feltet vises
const påkrevdJaNeiNår = (vises: (data: FormFields) => boolean) => ({
  validate: (value: string | undefined, data: FormFields) => !vises(data) || !!value || 'Velg ja eller nei.',
});

export const VurderVilkar = ({ vurdering1112, grunnlag, kanVurdere }: Props) => {
  const router = useRouter();
  const vurdering = grunnlag.vurdering;
  const arenasaksnummer = vurdering1112.arenasaksnummer;
  const behandlingId = vurdering1112.behandlingId;
  // Sendt tilbake fra beslutter: vilkårene skal endres, så kortet åpnes i redigering
  const { visningModus, formReadOnly, onEndre, avsluttEndring } = useUnntaksvurderingVisning(
    kanVurdere,
    !!vurdering,
    vurdering1112.status === 'SENDT_TILBAKE'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [feilmelding, setFeilmelding] = useState<string>();

  const { formFields, form } = useConfigForm<FormFields>(
    {
      vilkårsvurdering: {
        type: 'textarea',
        label: 'Vilkårsvurdering',
        description: 'Her skal du begrunne hvorfor ... og hvilke kilder du baserer vurderingen på',
        defaultValue: vurdering?.vilkårsvurdering ?? '',
        rules: { validate: (value) => !!value?.trim() || 'Du må skrive en vilkårsvurdering.' },
      },
      erIArbeid: {
        type: 'radio',
        label: 'Er brukeren i arbeid?',
        defaultValue: getJaNeiEllerUndefined(vurdering?.erIArbeid),
        options: JaEllerNeiOptions,
        rules: påkrevdJaNei,
      },
      erNærVedÅØkeArbeidsevnen: {
        type: 'radio',
        label:
          'Er det sannsynlig at brukeren er nær ved å kunne øke arbeidsevnen sin, og det vurderes at brukeren har eller kan oppnå en arbeidsevne på mer enn 50 prosent i løpet av de neste 12 månedene?',
        defaultValue: getJaNeiEllerUndefined(vurdering?.erNærVedÅØkeArbeidsevnen),
        options: JaEllerNeiOptions,
        rules: påkrevdJaNeiNår((data) => data.erIArbeid === JaEllerNei.Ja),
      },
      erNærVedÅKommeIArbeid: {
        type: 'radio',
        label:
          'Er brukeren nær ved å bli satt i stand til å skaffe eller gå tilbake til arbeid over 50 prosent i løpet av de neste 12 månedene?',
        defaultValue: getJaNeiEllerUndefined(vurdering?.erNærVedÅKommeIArbeid),
        options: JaEllerNeiOptions,
        rules: påkrevdJaNeiNår((data) => data.erIArbeid === JaEllerNei.Nei),
      },
      deltarPåOpplæringstiltak: {
        type: 'radio',
        label: 'Deltar brukeren på opplæringstiltak?',
        defaultValue: getJaNeiEllerUndefined(vurdering?.deltarPåOpplæringstiltak),
        options: JaEllerNeiOptions,
        rules: påkrevdJaNei,
      },
      opplæringstiltakSluttdato: {
        type: 'date_input',
        label: 'Hvilken dato slutter opplæringstiltaket',
        defaultValue: vurdering?.opplæringstiltakSluttdato
          ? formaterDatoForFrontend(vurdering.opplæringstiltakSluttdato)
          : '',
        rules: { validate: (value, data) => data.deltarPåOpplæringstiltak !== JaEllerNei.Ja || validerDato(value) },
      },
      begrunnelseTilBrev: {
        type: 'select',
        label: 'Begrunnelse til brev',
        defaultValue: vurdering?.begrunnelseTilBrev ?? '',
        options: begrunnelseTilBrevOptions,
        rules: { required: 'Du må velge en begrunnelse til brev.' },
      },
      brevtekst: {
        type: 'textarea',
        label: 'Brevtekst',
        defaultValue: vurdering?.brevtekst ?? '',
        rules: { validate: (value) => !!value?.trim() || 'Du må skrive en brevtekst.' },
      },
    },
    { readOnly: formReadOnly }
  );

  const erIArbeid = form.watch('erIArbeid');
  const deltarPåOpplæringstiltak = form.watch('deltarPåOpplæringstiltak') === JaEllerNei.Ja;
  const vurderingStatus = utledVilkarStatus({
    erIArbeid,
    erNærVedÅØkeArbeidsevnen: form.watch('erNærVedÅØkeArbeidsevnen'),
    erNærVedÅKommeIArbeid: form.watch('erNærVedÅKommeIArbeid'),
    deltarPåOpplæringstiltak: form.watch('deltarPåOpplæringstiltak'),
  });

  return (
    <UnntaksvurderingKort
      heading="§ 11-12 Forlengelse av stønadsperiode i inntil to år"
      id="vilkar-11-12"
      isLoading={isLoading}
      feilmelding={feilmelding}
      knappTekst="Send til beslutter"
      visningModus={visningModus}
      onEndre={onEndre}
      sporing={vurdering?.sporing}
      onAvbryt={() => {
        form.reset();
        avsluttEndring();
      }}
      onSubmit={form.handleSubmit(async (data) => {
        if (isLoading || formReadOnly || data.begrunnelseTilBrev === '') return;
        const sluttdato = deltarPåOpplæringstiltak ? parseDatoFraDatePicker(data.opplæringstiltakSluttdato) : undefined;
        setIsLoading(true);
        setFeilmelding(undefined);
        const res = await unntaksvurderingLagreVilkarClient(arenasaksnummer, behandlingId, {
          vilkårsvurdering: data.vilkårsvurdering.trim(),
          erIArbeid: data.erIArbeid === JaEllerNei.Ja,
          erNærVedÅØkeArbeidsevnen:
            erIArbeid === JaEllerNei.Ja ? data.erNærVedÅØkeArbeidsevnen === JaEllerNei.Ja : null,
          erNærVedÅKommeIArbeid: erIArbeid === JaEllerNei.Nei ? data.erNærVedÅKommeIArbeid === JaEllerNei.Ja : null,
          deltarPåOpplæringstiltak: deltarPåOpplæringstiltak,
          opplæringstiltakSluttdato: sluttdato ? format(sluttdato, 'yyyy-MM-dd') : null,
          begrunnelseTilBrev: data.begrunnelseTilBrev,
          brevtekst: data.brevtekst.trim(),
        });
        setIsLoading(false);
        if (isError(res)) {
          setFeilmelding(res.apiException.message);
          return;
        }
        avsluttEndring();
        router.refresh();
      })}
    >
      <VStack gap="space-16">
        <SendtTilbakeVarsel vurdering1112={vurdering1112} />
        <HStack gap="space-16">
          <Link href="" target="_blank" rel="noopener noreferrer">
            Rundskriv § 11-12 (lovdata-no) PLACEHOLDER
            <ExternalLinkIcon aria-hidden />
          </Link>
          <Link href="" target="_blank" rel="noopener noreferrer">
            Rutine § 11-12 forlengelse PLACEHOLDER
            <ExternalLinkIcon aria-hidden />
          </Link>
        </HStack>
        <HStack gap="space-8" align="center" justify="space-between">
          <Tag size="small" variant="outline" data-color="neutral">
            Sak {arenasaksnummer}
          </Tag>
          <VurderingStatusTag status={vurderingStatus} />
        </HStack>
        <FormField form={form} formField={formFields.vilkårsvurdering} />
        <FormField form={form} formField={formFields.erIArbeid} horizontalRadio />
        {erIArbeid === JaEllerNei.Ja && (
          <FormField form={form} formField={formFields.erNærVedÅØkeArbeidsevnen} horizontalRadio />
        )}
        {erIArbeid === JaEllerNei.Nei && (
          <FormField form={form} formField={formFields.erNærVedÅKommeIArbeid} horizontalRadio />
        )}
        <FormField form={form} formField={formFields.deltarPåOpplæringstiltak} horizontalRadio />
        {deltarPåOpplæringstiltak && <FormField form={form} formField={formFields.opplæringstiltakSluttdato} />}
        <FormField form={form} formField={formFields.begrunnelseTilBrev} className="fit-content" />
        <FormField form={form} formField={formFields.brevtekst} />
      </VStack>
    </UnntaksvurderingKort>
  );
};
