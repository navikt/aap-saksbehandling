'use client';

import { BodyShort, Box, Checkbox, ErrorMessage, Heading, HStack, Label, Radio, VStack } from '@navikt/ds-react';
import { ComboboxWrapper } from 'components/form/comboboxwrapper/ComboboxWrapper';
import { DateInputWrapper } from 'components/form/dateinputwrapper/DateInputWrapper';
import { RadioGroupWrapper } from 'components/form/radiogroupwrapper/RadioGroupWrapper';
import { alleLandUtenNorge } from 'lib/utils/countries';
import { validerDato } from 'lib/validation/dateValidation';
import { Controller, useFieldArray, UseFormReturn } from 'react-hook-form';

import {
  antallDager,
  overlapper,
  Periode,
  SøknadUtenlandsoppholdForm,
  tilEndring,
  tilPeriode,
  tilPeriodeFraBackend,
  validerEndringer,
  VedtattOpphold,
  visPeriode,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { landnavn, VedtatteUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VedtatteUtenlandsopphold';

type Props = {
  form: UseFormReturn<SøknadUtenlandsoppholdForm>;
  vedtatte: VedtattOpphold[];
  readOnly: boolean;
};

export const EndreVedtatteUtenlandsopphold = ({ form, vedtatte, readOnly }: Props) => {
  const { control, getValues, watch, formState } = form;
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'endringer',
    rules: { validate: (_, verdier) => validerEndringer(verdier) },
  });
  const endringer = watch('endringer') ?? [];
  const valgte = endringer.map((endring) => endring.opprinneligFom);

  const velg = (rad: VedtattOpphold, valgt: boolean) => {
    if (valgt) {
      append(tilEndring(rad));
    } else {
      remove(valgte.indexOf(rad.opphold.fom));
    }
  };
  const velgAlle = (valgt: boolean) => {
    const eksisterende = getValues('endringer') ?? [];
    replace(
      valgt
        ? vedtatte.map((rad) => eksisterende.find((e) => e.opprinneligFom === rad.opphold.fom) ?? tilEndring(rad))
        : []
    );
  };

  /** Sjekker mot vedtatte opphold som ikke endres, og mot de andre endringene som ikke slettes. */
  const finnOverlapp = (index: number): Periode | undefined => {
    const denne = tilPeriode(getValues(`endringer.${index}`));
    if (!denne) return undefined;
    const alle = getValues('endringer');
    const valgteFom = alle.map((endring) => endring.opprinneligFom);
    const uendrede = vedtatte
      .filter(({ opphold }) => !valgteFom.includes(opphold.fom))
      .map(({ opphold }) => tilPeriodeFraBackend(opphold));
    const andreEndringer = alle
      .filter((endring, i) => i !== index && !endring.slett)
      .map(tilPeriode)
      .filter((periode) => periode !== undefined);
    return [...uendrede, ...andreEndringer].find((annen) => overlapper(denne, annen));
  };

  return (
    <VStack gap="space-24">
      <VStack gap="space-8">
        <Label as="p">Velg tidligere opphold som skal endres</Label>
        <VedtatteUtenlandsopphold rader={vedtatte} valg={{ valgte, onVelg: velg, onVelgAlle: velgAlle, readOnly }} />
        {formState.errors.endringer?.root && <ErrorMessage>{formState.errors.endringer.root.message}</ErrorMessage>}
      </VStack>

      {fields.map((field, index) => {
        const opprinnelig = vedtatte.find(({ opphold }) => opphold.fom === field.opprinneligFom);
        const slettes = endringer[index]?.slett ?? false;
        const periode = tilPeriode({ fom: watch(`endringer.${index}.fom`), tom: watch(`endringer.${index}.tom`) });
        const beholdes = () => !getValues(`endringer.${index}.slett`);
        return (
          <Box
            key={field.id}
            as="section"
            aria-label={`Endre tidligere utenlandsopphold ${index + 1}`}
            background="neutral-soft"
            borderRadius="12"
            padding="space-16"
          >
            <VStack gap="space-16">
              <VStack gap="space-4">
                <Heading level="3" size="xsmall">
                  Endre tidligere utenlandsopphold
                </Heading>
                {opprinnelig && (
                  <BodyShort size="small">
                    Vedtatt: {landnavn(opprinnelig.opphold.land)},{' '}
                    {visPeriode(tilPeriodeFraBackend(opprinnelig.opphold))}
                  </BodyShort>
                )}
              </VStack>
              <Controller
                name={`endringer.${index}.slett`}
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Checkbox
                    size="small"
                    checked={value}
                    onChange={(event) => onChange(event.target.checked)}
                    readOnly={readOnly}
                  >
                    Slett oppholdet
                  </Checkbox>
                )}
              />
              {!slettes && (
                <>
                  <ComboboxWrapper
                    name={`endringer.${index}.land`}
                    control={control}
                    label="Land"
                    options={alleLandUtenNorge}
                    rules={{ validate: (value) => (beholdes() && !value ? 'Du må velge et land' : undefined) }}
                    readOnly={readOnly}
                  />
                  <HStack gap="space-16" align="start">
                    <DateInputWrapper
                      name={`endringer.${index}.fom`}
                      control={control}
                      label="Fra og med"
                      rules={{ validate: (value) => (beholdes() ? validerDato(value as string) : undefined) }}
                      readOnly={readOnly}
                    />
                    <DateInputWrapper
                      name={`endringer.${index}.tom`}
                      control={control}
                      label="Til og med"
                      rules={{
                        validate: (value) => {
                          if (!beholdes()) return undefined;
                          const feil = validerDato(value as string);
                          if (feil) return feil;
                          if (!tilPeriode({ fom: getValues(`endringer.${index}.fom`), tom: value as string })) {
                            return 'Til og med-dato kan ikke være før fra og med-dato';
                          }
                          const overlapp = finnOverlapp(index);
                          if (overlapp) {
                            return `Oppholdet overlapper med et annet opphold (${visPeriode(overlapp)})`;
                          }
                        },
                      }}
                      readOnly={readOnly}
                    />
                  </HStack>
                  {periode && (
                    <Label as="p" size="small">
                      Oppholdets lengde: {antallDager(periode)} dager
                    </Label>
                  )}
                  <RadioGroupWrapper
                    name={`endringer.${index}.resultat`}
                    control={control}
                    label="Er oppholdet godkjent?"
                    size="small"
                    horisontal
                    readOnly={readOnly}
                  >
                    <Radio value="GODKJENT">Godkjent</Radio>
                    <Radio value="UNDERKJENT">Ikke godkjent</Radio>
                  </RadioGroupWrapper>
                </>
              )}
            </VStack>
          </Box>
        );
      })}
    </VStack>
  );
};
