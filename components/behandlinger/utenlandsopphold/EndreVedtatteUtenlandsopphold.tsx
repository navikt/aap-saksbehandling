'use client';

import { BodyShort, Box, Checkbox, ErrorMessage, Heading, HStack, Label, Radio, VStack } from '@navikt/ds-react';
import { ComboboxWrapper } from 'components/form/comboboxwrapper/ComboboxWrapper';
import { RadioGroupWrapper } from 'components/form/radiogroupwrapper/RadioGroupWrapper';
import { alleLandUtenNorge } from 'lib/utils/countries';
import { validerDato } from 'lib/validation/dateValidation';
import { Controller, useFieldArray, UseFormReturn } from 'react-hook-form';

import {
  antallDager,
  erSammeOpphold,
  erValgt,
  overlapper,
  Periode,
  SøknadUtenlandsoppholdForm,
  tilEndring,
  tilOppholdId,
  tilPeriode,
  tilPeriodeFraBackend,
  validerEndringer,
  VedtattOpphold,
  visPeriode,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { landnavn, VedtatteUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VedtatteUtenlandsopphold';
import { PencilFillIcon } from '@navikt/aksel-icons';
import { DateInputWrapper } from '../../form/dateinputwrapper/DateInputWrapper';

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
  const valgte = endringer.map((endring) => endring.opprinnelig);

  const velg = (rad: VedtattOpphold, valgt: boolean) => {
    if (valgt) {
      append(tilEndring(rad));
    } else {
      remove(valgte.findIndex((valgt) => erSammeOpphold(valgt, tilOppholdId(rad))));
    }
  };
  const velgAlle = (valgt: boolean) => {
    const eksisterende = getValues('endringer') ?? [];
    replace(
      valgt
        ? vedtatte.map(
            (rad) => eksisterende.find((e) => erSammeOpphold(e.opprinnelig, tilOppholdId(rad))) ?? tilEndring(rad)
          )
        : []
    );
  };
  /** Sjekker mot vedtatte opphold som ikke endres, og mot de andre endringene som ikke slettes. */
  /** Et godkjent opphold kan overlappe med et tidligere ikke godkjent opphold og visa versa. To godkjent opphold kan ikke overlappe. */
  const finnOverlapp = (index: number): Periode | undefined => {
    const denne = tilPeriode(getValues(`endringer.${index}`));
    if (!denne) return undefined;
    const alle = getValues('endringer');
    const valgte = alle.map((endring) => endring.opprinnelig);

    if (getValues(`endringer.${index}.resultat`) !== 'GODKJENT') return undefined;

    const uendrede = vedtatte
      .filter((rad) => rad.godkjent && !erValgt(rad, valgte))
      .map(({ opphold }) => tilPeriodeFraBackend(opphold));
    const andreEndringer = alle
      .filter((endring, i) => i !== index && !endring.slett && endring.resultat === 'GODKJENT')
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
        const opprinnelig = vedtatte.find((rad) => erSammeOpphold(tilOppholdId(rad), field.opprinnelig));
        const slettes = endringer[index]?.slett ?? false;
        const periode = tilPeriode({ fom: watch(`endringer.${index}.fom`), tom: watch(`endringer.${index}.tom`) });
        const beholdes = () => !getValues(`endringer.${index}.slett`);
        return (
          <Box
            key={field.id}
            as="section"
            aria-label={`Endre tidligere opphold ${index + 1}`}
            background={
              endringer[index].resultat === 'GODKJENT' && beholdes() ? 'success-moderateA' : 'danger-moderateA'
            }
            borderRadius="12"
            padding="space-16"
          >
            <VStack gap="space-16">
              <HStack gap="space-8">
                <PencilFillIcon fontSize={'1.5rem'} aria-hidden />
                <VStack gap="space-4">
                  <Heading level="3" size="xsmall">
                    Endre tidligere opphold
                  </Heading>
                  {opprinnelig && (
                    <BodyShort size="small">
                      Tidligere vedtak: {landnavn(opprinnelig.opphold.land)}{' '}
                      {visPeriode(tilPeriodeFraBackend(opprinnelig.opphold))},{' '}
                      {opprinnelig.godkjent ? 'innvilget' : 'avslag'}
                    </BodyShort>
                  )}
                </VStack>
              </HStack>
              {!slettes && (
                <>
                  <ComboboxWrapper
                    name={`endringer.${index}.land`}
                    control={control}
                    label="I hvilket land søker bruker om opphold?"
                    options={alleLandUtenNorge}
                    rules={{ validate: (value) => (beholdes() && !value ? 'Du må velge et land' : undefined) }}
                    readOnly={readOnly}
                  />
                  <HStack gap="space-16" align="start">
                    <DateInputWrapper
                      name={`endringer.${index}.fom`}
                      control={control}
                      label="Fra og med dato"
                      rules={{ validate: (value) => (beholdes() ? validerDato(value as string) : undefined) }}
                      readOnly={readOnly}
                    />
                    <DateInputWrapper
                      name={`endringer.${index}.tom`}
                      control={control}
                      label="Til og med dato"
                      rules={{
                        validate: (value) => {
                          if (!beholdes()) return undefined;
                          const feil = validerDato(value as string);
                          if (feil) return feil;
                          if (!tilPeriode({ fom: getValues(`endringer.${index}.fom`), tom: value as string })) {
                            return 'Til og med dato kan ikke være før fra og med dato';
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
                    <BodyShort size="small" weight={'semibold'}>
                      Oppholdets lengde: {antallDager(periode)} dager
                    </BodyShort>
                  )}
                  <RadioGroupWrapper
                    name={`endringer.${index}.resultat`}
                    control={control}
                    label="Får brukeren AAP under oppholdet i utlandet?"
                    size="small"
                    horisontal
                    readOnly={readOnly}
                  >
                    <Radio value="GODKJENT">Ja</Radio>
                    <Radio value="UNDERKJENT">Nei</Radio>
                  </RadioGroupWrapper>
                </>
              )}
              <Box borderWidth="0 0 1 0" borderColor="neutral-subtleA" />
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
                    Slett oppholdet (bruker får ikke brev)
                  </Checkbox>
                )}
              />
            </VStack>
          </Box>
        );
      })}
    </VStack>
  );
};
