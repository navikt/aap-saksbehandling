import { Button, VStack } from '@navikt/ds-react';
import { UseFormReturn } from 'react-hook-form';
import { isLocal, isProd } from 'lib/utils/environment';
import { JaEllerNei } from 'lib/utils/form';
import { DevtoolWrapper } from 'components/devtools/DevtoolWrapper';
import { BeslutterFormFields } from 'components/behandlinger/vedtak/beslutter/Beslutter';

export const BeslutterDevtools = ({ form }: { form: UseFormReturn<BeslutterFormFields> }) => {
  if (isProd()) return null;

  function godkjennAlle() {
    if (isLocal()) {
      const vurderinger = form.getValues('totrinnsvurderinger');
      vurderinger.forEach((_, index) => {
        form.setValue(`totrinnsvurderinger.${index}.godkjent`, JaEllerNei.Ja);
      });
    }
  }

  function underkjennAlle() {
    if (isLocal()) {
      const vurderinger = form.getValues('totrinnsvurderinger');
      vurderinger.forEach((_, index) => {
        form.setValue(`totrinnsvurderinger.${index}.godkjent`, JaEllerNei.Nei);
        form.setValue(`totrinnsvurderinger.${index}.begrunnelse`, 'Underkjent av devtools');
        form.setValue(`totrinnsvurderinger.${index}.grunner`, ['ANNET']);
      });
    }
  }

  return (
    <DevtoolWrapper>
      <VStack gap="space-8">
        <Button
          type={'button'}
          variant="secondary-neutral"
          size={'small'}
          className={'fit-content'}
          onClick={godkjennAlle}
        >
          ✅ Godkjenn alle
        </Button>
        <Button
          type={'submit'}
          variant="secondary-neutral"
          size={'small'}
          className={'fit-content'}
          onClick={godkjennAlle}
        >
          ✅ Godkjenn alle og bekreft
        </Button>
        <Button
          type={'submit'}
          variant="secondary-neutral"
          size={'small'}
          className={'fit-content'}
          onClick={underkjennAlle}
        >
          ❌ Underkjenn alle og bekreft
        </Button>
      </VStack>
    </DevtoolWrapper>
  );
};
