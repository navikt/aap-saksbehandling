'use client';

import { VStack } from '@navikt/ds-react';
import { FormField } from 'components/form/FormField';
import { useConfigForm } from 'components/form/FormHook';
import { UnntaksvurderingKort } from 'components/unntaksvurdering/UnntaksvurderingKort';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { JaEllerNei, JaEllerNeiOptions } from 'lib/postmottakForm';
import { VisningModus } from 'lib/types/visningTypes';
import { unntaksvurderingBesluttClient } from 'lib/unntaksvurderingClientApi';
import { isError } from 'lib/utils/api';

interface FormFields {
  godkjenner: JaEllerNei;
  kommentar: string;
}

interface Props {
  arenasaksnummer: string;
  behandlingId: string;
}

// Midlertidig: beslutterdelen har et nytt design som ikke er i skissene ennå
export const Beslutt1112 = ({ arenasaksnummer, behandlingId }: Props) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [feilmelding, setFeilmelding] = useState<string>();

  const { formFields, form } = useConfigForm<FormFields>({
    godkjenner: {
      type: 'radio',
      label: 'Godkjenner du innstillingen på § 11-12?',
      options: JaEllerNeiOptions,
      rules: { required: 'Velg ja eller nei.' },
    },
    kommentar: {
      type: 'textarea',
      label: 'Kommentar',
      rules: { validate: (value) => !!value?.trim() || 'Du må skrive en kommentar.' },
    },
  });

  return (
    <UnntaksvurderingKort
      heading="Beslutning § 11-12"
      id="beslutt-11-12"
      isLoading={isLoading}
      feilmelding={feilmelding}
      knappTekst="Send beslutning"
      visningModus={VisningModus.AKTIV_UTEN_AVBRYT}
      onEndre={() => {}}
      onAvbryt={() => {}}
      onSubmit={form.handleSubmit(async (data) => {
        if (isLoading) return;
        setIsLoading(true);
        setFeilmelding(undefined);
        const res = await unntaksvurderingBesluttClient(arenasaksnummer, behandlingId, {
          utfall: data.godkjenner === JaEllerNei.Ja ? 'GODKJENT' : 'SENDT_TILBAKE',
          kommentar: data.kommentar.trim(),
        });
        setIsLoading(false);
        if (isError(res)) {
          setFeilmelding(res.apiException.message);
          return;
        }
        router.refresh();
      })}
    >
      <VStack gap="space-16">
        <FormField form={form} formField={formFields.godkjenner} horizontalRadio />
        <FormField form={form} formField={formFields.kommentar} />
      </VStack>
    </UnntaksvurderingKort>
  );
};
