import { DatePicker, HStack, useRangeDatepicker } from '@navikt/ds-react';
import { Control, useController } from 'react-hook-form';
import { formaterDatoForFrontend, parseDatoFraDatePicker } from 'lib/utils/date';
import { SøknadUtenlandsoppholdForm } from './søknad-utenlandsopphold-utils';
import { validerDato } from '../../../lib/validation/dateValidation';

type OppholdPeriodeProps = {
  control: Control<SøknadUtenlandsoppholdForm>;
  rad: `endringer.${number}`;
  readOnly: boolean;
  validerFom: (value: string) => string | undefined;
  validerTom: (value: string) => string | undefined;
};

export function OppholdPeriode({ control, rad, readOnly, validerFom, validerTom }: OppholdPeriodeProps) {
  const fom = useController({
    control,
    name: `${rad}.fom`,
    rules: { validate: validerFom },
  });
  const tom = useController({
    control,
    name: `${rad}.tom`,
    rules: { validate: validerTom },
  });

  const { datepickerProps, fromInputProps, toInputProps } = useRangeDatepicker({
    defaultSelected: {
      from: parseDatoFraDatePicker(fom.field.value),
      to: parseDatoFraDatePicker(tom.field.value),
    },
    onRangeChange: (periode) => {
      fom.field.onChange(periode?.from ? formaterDatoForFrontend(periode.from) : '');
      tom.field.onChange(periode?.to ? formaterDatoForFrontend(periode.to) : '');
    },
  });

  return (
    <DatePicker {...datepickerProps}>
      <HStack gap="space-12" align="start">
        <DatePicker.Input
          {...fromInputProps}
          label="Fra og med dato"
          readOnly={readOnly}
          error={fom.fieldState.error?.message}
          size={"small"}
        />
        <DatePicker.Input
          {...toInputProps}
          label="Til og med dato"
          readOnly={readOnly}
          error={tom.fieldState.error?.message}
          size={"small"}
        />
      </HStack>
    </DatePicker>
  );
}
