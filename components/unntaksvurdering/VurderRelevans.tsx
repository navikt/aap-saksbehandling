'use client';

import { VStack } from '@navikt/ds-react';
import { FormField } from 'components/form/FormField';
import { useConfigForm } from 'components/form/FormHook';
import { UnntaksvurderingKort, useUnntaksvurderingVisning } from 'components/unntaksvurdering/UnntaksvurderingKort';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Relevans1112, RelevansGrunnlag } from 'lib/types/unntaksvurderingTypes';
import { unntaksvurderingLagreRelevansClient } from 'lib/unntaksvurderingClientApi';
import { isError } from 'lib/utils/api';

interface FormFields {
  relevans: Relevans1112;
  begrunnelse: string;
}

interface Props {
  arenasaksnummer: string;
  behandlingId: string;
  grunnlag: RelevansGrunnlag;
  kanVurdere: boolean;
}

const relevansOptions: { label: string; value: Relevans1112 }[] = [
  { label: 'Ja', value: 'JA' },
  {
    label: 'Nei, brukeren er tilbake i arbeid og skal avslutte AAP før det er behov for unntak',
    value: 'NEI_TILBAKE_I_ARBEID',
  },
  { label: 'Nei, brukeren vurderes for uføre og skal over på § 11-18', value: 'NEI_VURDERES_FOR_UFØRE' },
  { label: 'Nei, brukeren er avklart til arbeid og skal over på § 11-17', value: 'NEI_AVKLART_TIL_ARBEID' },
];

export const VurderRelevans = ({ arenasaksnummer, behandlingId, grunnlag, kanVurdere }: Props) => {
  const router = useRouter();
  const vurdering = grunnlag.vurdering;
  const { visningModus, formReadOnly, onEndre, avsluttEndring } = useUnntaksvurderingVisning(kanVurdere, !!vurdering);
  const [isLoading, setIsLoading] = useState(false);
  const [feilmelding, setFeilmelding] = useState<string>();

  const { formFields, form } = useConfigForm<FormFields>(
    {
      relevans: {
        type: 'radio',
        label: 'Er det aktuelt å vurdere brukeren for unntak etter § 11-12',
        defaultValue: vurdering?.relevans ?? 'JA',
        options: relevansOptions,
        rules: { required: 'Velg et alternativ.' },
      },
      begrunnelse: {
        type: 'textarea',
        label: 'Begrunnelse',
        defaultValue: vurdering?.begrunnelse ?? '',
        rules: { validate: (value) => !!value?.trim() || 'Du må skrive en begrunnelse.' },
      },
    },
    { readOnly: formReadOnly }
  );

  return (
    <UnntaksvurderingKort
      heading="Er det relevant å vurdere unntak etter § 11-12 i denne saken (frivillig)"
      id="relevans-11-12"
      isLoading={isLoading}
      feilmelding={feilmelding}
      knappTekst="Lagre svar"
      visningModus={visningModus}
      onEndre={onEndre}
      sporing={vurdering?.sporing}
      onAvbryt={() => {
        form.reset();
        avsluttEndring();
      }}
      onSubmit={form.handleSubmit(async (data) => {
        if (isLoading || formReadOnly) return;
        setIsLoading(true);
        setFeilmelding(undefined);
        const res = await unntaksvurderingLagreRelevansClient(arenasaksnummer, behandlingId, {
          relevans: data.relevans,
          begrunnelse: data.begrunnelse.trim(),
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
        <FormField form={form} formField={formFields.relevans} />
        <FormField form={form} formField={formFields.begrunnelse} />
      </VStack>
    </UnntaksvurderingKort>
  );
};
