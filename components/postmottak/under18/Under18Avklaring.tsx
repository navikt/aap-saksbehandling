'use client';

import { BodyShort, Box, Button, Dialog, InfoCard, VStack } from '@navikt/ds-react';
import { InformationSquareIcon } from '@navikt/aksel-icons';
import { FormField } from 'components/form/FormField';
import { useConfigForm } from 'components/form/FormHook';
import { PostmottakVilkårskort } from 'components/postmottak/vilkårskort/PostmottakVilkårskort';
import styles from './Under18.module.css';
import { usePostmottakLøsBehovOgGåTilNesteSteg } from 'hooks/postmottak/PostmottakLøsBehovOgGåTilNesteStegHook';
import { usePostmottakVilkårskortVisning } from 'hooks/postmottak/PostmottakVisningHook';
import { Behovstype, getJaNeiEllerUndefined, JaEllerNei, JaEllerNeiOptions } from 'lib/postmottakForm';
import { Under18Grunnlag, Under18Løsning } from 'lib/types/postmottakTypes';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { intervalToDuration, parseISO } from 'date-fns';
import { ReactNode, useRef, useState } from 'react';

interface FormFields {
  svar: JaEllerNei;
}

interface Props {
  behandlingsreferanse: string;
  behandlingsVersjon: number;
  grunnlag: Under18Grunnlag;
  foreldreansvar: ReactNode;
  aldersgruppe: NonNullable<Under18Grunnlag['aldersgrunnlag']>['aldersgruppe'];
  steg: 'AVKLAR_UNDER18' | 'AVKLAR_UNDER18_SAMTYKKE';
  readOnly: boolean;
}

export function Under18Avklaring({
  behandlingsreferanse,
  behandlingsVersjon,
  grunnlag,
  foreldreansvar,
  aldersgruppe,
  steg,
  readOnly,
}: Props) {
  const samtykke = steg === 'AVKLAR_UNDER18_SAMTYKKE';
  const forUng = aldersgruppe === 'FOR_UNG';
  const [henleggelse, setHenleggelse] = useState<Under18Løsning>();
  const avbrytRef = useRef<HTMLButtonElement>(null);
  const { visningModus, formReadOnly, visningActions } = usePostmottakVilkårskortVisning(readOnly, steg);
  const { formFields, form } = useConfigForm<FormFields>(
    {
      svar: {
        type: 'radio',
        label: samtykke
          ? 'Er samtykket vedlagt og signert av foreldre med foreldreansvar?'
          : 'Søkeren har fylt 18 år. Vil søkeren fortsette med søknaden?',
        options: JaEllerNeiOptions,
        defaultValue: getJaNeiEllerUndefined(
          samtykke ? grunnlag.samtykkevurdering?.beggeForeldreSamtykket : grunnlag.søknadsavklaring?.søkerVilFortsette
        ),
        rules: {
          validate: (value) => (!samtykke && forUng) || !!value || 'Velg ja eller nei.',
        },
      },
    },
    { readOnly: formReadOnly }
  );
  const svar = form.watch('svar');
  const knappTekst = samtykke
    ? svar === JaEllerNei.Nei
      ? 'Sett på vent'
      : 'Opprett sak'
    : forUng || svar === JaEllerNei.Nei
      ? 'Henlegg'
      : 'Opprett sak';
  const { løsBehovOgGåTilNesteSteg, isLoading, status, løsBehovOgGåTilNesteStegError } =
    usePostmottakLøsBehovOgGåTilNesteSteg<Under18Løsning>(steg);
  if (!samtykke && aldersgruppe === 'SAMTYKKE') return null;

  const alder = grunnlag.aldersgrunnlag
    ? intervalToDuration({ start: parseISO(grunnlag.aldersgrunnlag.fødselsdato), end: new Date() })
    : undefined;

  const sendLøsning = (behov: Under18Løsning) => {
    if (isLoading || formReadOnly) return;
    løsBehovOgGåTilNesteSteg({
      referanse: behandlingsreferanse,
      behandlingVersjon: behandlingsVersjon,
      behov,
    });
  };

  return (
    <>
      <PostmottakVilkårskort
        heading={samtykke ? 'Avklar samtykke' : 'Avklar søknaden'}
        steg={steg}
        isLoading={isLoading}
        status={status}
        løsBehovOgGåTilNesteStegError={løsBehovOgGåTilNesteStegError}
        knappTekst={knappTekst}
        visningModus={visningModus}
        visningActions={visningActions}
        formReset={() => form.reset()}
        onSubmit={form.handleSubmit((data) => {
          if (isLoading || formReadOnly) return;
          const behov: Under18Løsning = samtykke
            ? {
                behovstype: Behovstype.AVKLAR_UNDER18_SAMTYKKE,
                beggeForeldreSamtykket: data.svar === JaEllerNei.Ja,
              }
            : {
                behovstype: Behovstype.AVKLAR_UNDER18_SØKNAD,
                situasjon: forUng ? 'SØKER_FOR_UNG' : 'SØKER_FYLT_18',
                søkerVilFortsette: !forUng && data.svar === JaEllerNei.Ja,
              };
          if (!samtykke && (forUng || data.svar === JaEllerNei.Nei)) {
            setHenleggelse(behov);
          } else {
            sendLøsning(behov);
          }
        })}
      >
        <VStack gap="space-16">
          {grunnlag.aldersgrunnlag && (
            <Box className={styles.faktaboks} background="info-soft" borderRadius="12" padding="space-16">
              <VStack gap="space-8">
                {alder && (
                  <>
                    <BodyShort weight="semibold">Barnets alder</BodyShort>
                    <BodyShort size="small">
                      {alder.years ?? 0} år og {alder.months ?? 0} {alder.months === 1 ? 'måned' : 'måneder'} (
                      {formaterDatoForFrontend(grunnlag.aldersgrunnlag.fødselsdato)})
                    </BodyShort>
                  </>
                )}
              </VStack>
            </Box>
          )}
          {!samtykke && forUng && (
            <InfoCard data-color="info" size="small" className={styles.faktaboks}>
              <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
                <InfoCard.Title>Henlegg søknaden</InfoCard.Title>
              </InfoCard.Header>
              <InfoCard.Content>
                Gå i dialog med brukeren om å henlegge søknaden og eventuelt søke igjen senere.
              </InfoCard.Content>
            </InfoCard>
          )}
          {(samtykke || !forUng) && <FormField form={form} formField={formFields.svar} />}
          {samtykke && foreldreansvar}
          {samtykke && svar === JaEllerNei.Ja && (
            <InfoCard data-color="info" size="small" className={styles.faktaboks}>
              <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
                <InfoCard.Title>Opprett ny sak</InfoCard.Title>
              </InfoCard.Header>
              <InfoCard.Content>Når søknaden med signert samtykke er på plass, vil ny sak opprettes.</InfoCard.Content>
            </InfoCard>
          )}
          {samtykke && svar === JaEllerNei.Nei && (
            <InfoCard data-color="info" size="small" className={styles.faktaboks}>
              <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
                <InfoCard.Title>Hent inn samtykke</InfoCard.Title>
              </InfoCard.Header>
              <InfoCard.Content>
                <VStack gap="space-8">
                  <BodyShort size="small">
                    Send søknaden og samtykkeskjemaet i posten til foresatte. Når søknaden kommer tilbake med signert
                    samtykkeskjema, kan en sak opprettes og behandles i Kelvin.
                  </BodyShort>
                  <BodyShort size="small">Behandlingen settes på vent.</BodyShort>
                </VStack>
              </InfoCard.Content>
            </InfoCard>
          )}
          {!samtykke && !forUng && svar === JaEllerNei.Nei && <BodyShort size="small">Søknaden henlegges.</BodyShort>}
        </VStack>
      </PostmottakVilkårskort>
      <Dialog
        open={henleggelse !== undefined}
        onOpenChange={(open) => {
          if (!open) setHenleggelse(undefined);
        }}
      >
        <Dialog.Popup closeOnOutsideClick={false} initialFocusTo={avbrytRef}>
          <Dialog.Header>
            <Dialog.Title>Er du sikker på at du vil henlegge søknaden?</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <Dialog.Description>
              {forUng
                ? 'Søknaden henlegges fordi søkeren er under 17 år og 9 måneder.'
                : 'Søknaden henlegges fordi søkeren ikke vil fortsette med søknaden.'}
            </Dialog.Description>
          </Dialog.Body>
          <Dialog.Footer>
            <Button
              type="button"
              data-color="danger"
              loading={isLoading}
              onClick={() => {
                if (!henleggelse || isLoading || formReadOnly) return;
                sendLøsning(henleggelse);
                setHenleggelse(undefined);
              }}
            >
              Henlegg
            </Button>
            <Button ref={avbrytRef} type="button" variant="secondary" onClick={() => setHenleggelse(undefined)}>
              Avbryt
            </Button>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog>
    </>
  );
}
