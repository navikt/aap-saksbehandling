import { JaEllerNei, JaEllerNeiOptions } from 'lib/utils/form';
import { ToTrinnsVurderingGrunn } from 'lib/types/types';
import { FormFieldType } from 'components/form/FormHook';
import { Bleed, Box, Button, HelpText, HStack, VStack } from '@navikt/ds-react';
import { useFormContext } from 'react-hook-form';
import { FormField, ValuePair } from 'components/form/FormField';
import { BeslutterFormFields } from 'components/behandlinger/vedtak/beslutter/Beslutter';

interface Props {
  index: number;
  sendInnBeslutning: () => void;
  sendInnBeslutningIsLoading: boolean;
  readOnly: boolean;
}

const grunnOptions: ValuePair<ToTrinnsVurderingGrunn>[] = [
  { label: 'Mangler i utredning før vilkårsvurderingen', value: 'MANGLENDE_UTREDNING' },
  { label: 'Mangler i vilkårsvurderingen', value: 'MANGELFULL_BEGRUNNELSE' },
  { label: 'Feil resultat i vedtaket', value: 'FEIL_LOVANVENDELSE' },
  { label: 'Annen returårsak', value: 'ANNET' },
];

export const BeslutterForm = ({ index, sendInnBeslutning, sendInnBeslutningIsLoading, readOnly }: Props) => {
  const form = useFormContext<BeslutterFormFields>();

  const godkjentFormFieldValue = form.watch(`totrinnsvurderinger.${index}.godkjent`);
  const vurderingErIkkeGodkjent = godkjentFormFieldValue === JaEllerNei.Nei;

  const godkjent: FormFieldType<BeslutterFormFields> = {
    type: 'radio',
    name: `totrinnsvurderinger.${index}.godkjent`,
    label: 'Godkjenner du vilkårsvurderingen?',
    options: JaEllerNeiOptions,
  };

  const begrunnelse: FormFieldType<BeslutterFormFields> = {
    type: 'textarea',
    name: `totrinnsvurderinger.${index}.begrunnelse`,
    label: 'Begrunnelse for retur',
    rules: {
      required: 'Du må gi en begrunnelse',
      validate: {
        ikkeKunWhitespace: (value) =>
          value && (value as string).trim().length === 0
            ? 'Begrunnelse kan ikke være tom eller kun inneholde mellomrom'
            : true,
      },
    },
  };
  const grunner: FormFieldType<BeslutterFormFields> = {
    type: 'checkbox',
    name: `totrinnsvurderinger.${index}.grunner`,
    label: 'Returårsak',
    options: grunnOptions,
    rules: { required: 'Du må oppgi en årsak' },
  };

  return (
    <Bleed marginInline={'space-12'} marginBlock={'space-0 space-12'}>
      <Box background={'brand-blue-moderateA'} padding={'space-16'} borderRadius={'0 0 12 12'}>
        <VStack gap={'space-16'}>
          <FormField form={form} formField={godkjent} readOnly={readOnly} />
          {vurderingErIkkeGodkjent && (
            <>
              <FormField form={form} formField={begrunnelse} readOnly={readOnly} />
              <FormField form={form} formField={grunner} readOnly={readOnly} />
            </>
          )}

          {vurderingErIkkeGodkjent && !readOnly && (
            <HStack gap={'space-16'} align={'baseline'}>
              <Button
                type="button"
                variant={'secondary'}
                onClick={sendInnBeslutning}
                className={'fit-content'}
                loading={sendInnBeslutningIsLoading}
              >
                Bekreft og returner
              </Button>
              <HelpText title="Informasjon om returnering av beslutning" placement={'right'}>
                Du kan returnere direkte herfra uten å vurdere resten av vilkårsvurderingene, eller du kan vurdere alle
                og deretter returnere nederst på siden.
              </HelpText>
            </HStack>
          )}
        </VStack>
      </Box>
    </Bleed>
  );
};
