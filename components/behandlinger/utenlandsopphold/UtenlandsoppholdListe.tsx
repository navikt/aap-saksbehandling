'use client';

import { CheckmarkCircleFillIcon, PlusIcon, TrashIcon, XMarkOctagonFillIcon } from '@navikt/aksel-icons';
import { BodyShort, Box, Button, Heading, HStack, VStack } from '@navikt/ds-react';
import { ComboboxWrapper } from 'components/form/comboboxwrapper/ComboboxWrapper';
import { DateInputWrapper } from 'components/form/dateinputwrapper/DateInputWrapper';
import { alleLandUtenNorge } from 'lib/utils/countries';
import { validerDato } from 'lib/validation/dateValidation';
import { useFieldArray, UseFormReturn } from 'react-hook-form';
import {
  aktiveOpphold,
  antallDager,
  Oppholdsliste,
  overlapper,
  Periode,
  SøknadUtenlandsoppholdForm,
  tilPeriode,
  tomtOpphold,
  visPeriode,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import styles from './UtenlandsoppholdListe.module.css';

type Props = {
  form: UseFormReturn<SøknadUtenlandsoppholdForm>;
  liste: Oppholdsliste;
  /** Vedtatte opphold som ikke fjernes i denne behandlingen. */
  vedtattePerioder: Periode[];
  readOnly: boolean;
};

const tekster: Record<Oppholdsliste, { tittel: string; tomListe: string; leggTil: string }> = {
  godkjente: {
    tittel: 'Registrer godkjent opphold',
    tomListe: 'Ingen godkjente opphold er registrert.',
    leggTil: 'Legg til opphold',
  },
  underkjente: {
    tittel: 'Registrer avslått opphold',
    tomListe: 'Ingen avslåtte opphold er registrert.',
    leggTil: 'Legg til opphold',
  },
};

export const UtenlandsoppholdListe = ({ form, liste, vedtattePerioder, readOnly }: Props) => {
  const { control, getValues, watch } = form;
  const { fields, append, remove } = useFieldArray({ control, name: liste });
  const { tittel, tomListe, leggTil } = tekster[liste];

  /** Et godkjent opphold kan overlappe med et tidligere ikke godkjent opphold og visa versa. To godkjent opphold kan ikke overlappe. */
  const finnOverlapp = (index: number): Periode | undefined => {
    if (liste === 'underkjente') return undefined;
    const denne = tilPeriode(getValues(`${liste}.${index}`));
    if (!denne) return undefined;
    const aktive = aktiveOpphold(getValues());
    const andreNye = aktive[liste]
      .filter((_, i) => i !== index)
      .map(tilPeriode)
      .filter((periode) => periode !== undefined);
    return [...vedtattePerioder, ...andreNye].find((annen) => overlapper(denne, annen));
  };

  return (
    <Box
      as="section"
      aria-label={tittel}
      background={liste === 'godkjente' ? 'success-moderateA' : 'danger-moderateA'}
      borderRadius="12"
      padding="space-16"
    >
      <VStack gap="space-16">
        <Heading level="3" size="xsmall">
          <HStack gap={'space-8'} align={'center'}>
            {liste == 'godkjente' ? (
              <CheckmarkCircleFillIcon className={styles.godkjentIkon} fontSize={'1.5rem'} aria-hidden />
            ) : (
              <XMarkOctagonFillIcon className={styles.avslåttIkon} fontSize={'1.5rem'} aria-hidden />
            )}
            {tittel}
          </HStack>
        </Heading>
        {fields.length === 0 && <BodyShort size="small">{tomListe}</BodyShort>}
        {fields.map((field, index) => {
          const periode = tilPeriode({ fom: watch(`${liste}.${index}.fom`), tom: watch(`${liste}.${index}.tom`) });
          return (
            <VStack key={field.id} gap="space-16">
              <ComboboxWrapper
                name={`${liste}.${index}.land`}
                control={control}
                label="I hvilket land søker brukeren opphold?"
                options={alleLandUtenNorge}
                rules={{ required: 'Du må velge et land' }}
                readOnly={readOnly}
              />
              <HStack gap="space-16" align="start">
                <DateInputWrapper
                  name={`${liste}.${index}.fom`}
                  control={control}
                  label="Fra og med dato"
                  rules={{ validate: (value) => validerDato(value as string) }}
                  readOnly={readOnly}
                />
                <DateInputWrapper
                  name={`${liste}.${index}.tom`}
                  control={control}
                  label="Til og med dato"
                  rules={{
                    validate: (value) => {
                      const feil = validerDato(value as string);
                      if (feil) return feil;
                      if (!tilPeriode({ fom: getValues(`${liste}.${index}.fom`), tom: value as string })) {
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
              {periode && <BodyShort size="small">Oppholdets lengde: {antallDager(periode)} dager</BodyShort>}
              {!readOnly && (
                <Button
                  type="button"
                  variant="tertiary"
                  size="small"
                  className="fit-content"
                  icon={<TrashIcon aria-hidden />}
                  onClick={() => remove(index)}
                >
                  Fjern opphold
                </Button>
              )}
              <Box borderWidth="0 0 1 0" borderColor="neutral-subtleA" />
            </VStack>
          );
        })}
        {!readOnly && (
          <Button
            type="button"
            variant="tertiary"
            size="small"
            className="fit-content"
            icon={<PlusIcon aria-hidden />}
            onClick={() => append(tomtOpphold)}
          >
            {leggTil}
          </Button>
        )}
      </VStack>
    </Box>
  );
};
