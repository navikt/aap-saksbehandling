'use client';

import { BodyLong, BodyShort, Box, Button, Dialog, HStack, InfoCard, Label, List, VStack } from '@navikt/ds-react';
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
import { ReactNode, useId, useRef, useState } from 'react';
import { EksterneLenkerIVilkårskort } from 'components/vilkaarskort/eksternelenkerivilkårskort/EksterneLenkerIVilkårskort';

interface FormFields {
  svar: JaEllerNei;
}

interface Props {
  behandlingsreferanse: string;
  behandlingsVersjon: number;
  grunnlag: Under18Grunnlag;
  foreldreansvar: ReactNode;
  journalposter?: ReactNode;
  aldersgruppe: NonNullable<Under18Grunnlag['aldersgrunnlag']>['aldersgruppe'];
  steg: 'AVKLAR_UNDER18' | 'AVKLAR_UNDER18_SAMTYKKE';
  readOnly: boolean;
}

export function Under18Avklaring({
  behandlingsreferanse,
  behandlingsVersjon,
  grunnlag,
  foreldreansvar,
  journalposter,
  aldersgruppe,
  steg,
  readOnly,
}: Props) {
  const samtykke = steg === 'AVKLAR_UNDER18_SAMTYKKE';
  const forUng = aldersgruppe === 'FOR_UNG';
  const [henleggelse, setHenleggelse] = useState<Under18Løsning>();
  const avbrytRef = useRef<HTMLButtonElement>(null);
  const henleggelseDescriptionId = useId();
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
      ? 'Sett behandlingen på vent'
      : 'Opprett ny sak'
    : forUng || svar === JaEllerNei.Nei
      ? 'Henlegg søknaden'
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
        heading={'Vurder samtykke'}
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
          <EksterneLenkerIVilkårskort steg="AVKLAR_UNDER18" />
          {grunnlag.aldersgrunnlag && (
            <Box
              maxWidth="30rem"
              background="info-moderateA"
              borderColor="info-subtleA"
              borderWidth="1"
              borderRadius="12"
              padding="space-16"
            >
              <VStack gap="space-4">
                {alder && (
                  <>
                    <Label size={'medium'}>Barnets alder</Label>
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
                Brukeren er under 17 år og 9 måneder, og søknaden om AAP kan ikke behandles. Send brev til brukeren, med
                kopi til den eller de med foreldreansvar, med informasjon om at søknaden er henlagt. Når du henlegger,
                vil det ikke opprettes en sak, og søknaden blir journalført automatisk.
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
              <InfoCard.Content>
                Når søknaden med signert(e) samtykke(r) er på plass, opprett ny sak i Kelvin.
              </InfoCard.Content>
            </InfoCard>
          )}
          {samtykke && svar === JaEllerNei.Nei && (
            <InfoCard data-color="info" size="small" className={styles.faktaboks}>
              <InfoCard.Header icon={<InformationSquareIcon aria-hidden />}>
                <InfoCard.Title>Hent inn samtykke</InfoCard.Title>
              </InfoCard.Header>
              <InfoCard.Content>
                <List as="ol" size="small">
                  <List.Item>
                    Send den utfylte søknaden og samtykkeskjema i posten til den eller de med foreldreansvar. Sett
                    behandlingen på vent i mellomtiden.
                  </List.Item>
                  <List.Item>Når søknaden med samtykkeskjema kommer tilbake, tas behandlingen av vent.</List.Item>
                </List>
              </InfoCard.Content>
            </InfoCard>
          )}
          {!samtykke && !forUng && svar === JaEllerNei.Nei && <BodyShort size="small">Søknaden henlegges.</BodyShort>}
          {journalposter}
        </VStack>
      </PostmottakVilkårskort>
      <Dialog
        open={henleggelse !== undefined}
        onOpenChange={(open) => {
          if (!open) setHenleggelse(undefined);
        }}
      >
        <Dialog.Popup
          width="43.75rem"
          closeOnOutsideClick={false}
          initialFocusTo={avbrytRef}
          aria-describedby={henleggelseDescriptionId}
        >
          <Dialog.Header>
            <Dialog.Title>Vil du henlegge søknaden?</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <BodyLong id={henleggelseDescriptionId}>
              Når du henlegger, vil det ikke opprettes en sak, og søknaden blir journalført automatisk. Du kan ikke
              angre henleggelsen, og brukeren må da søke på nytt.
            </BodyLong>
          </Dialog.Body>
          <Dialog.Footer>
            <HStack width="100%" gap="space-16" justify="end" paddingBlock="space-0 space-4">
              <Button ref={avbrytRef} type="button" variant="secondary" onClick={() => setHenleggelse(undefined)}>
                Avbryt
              </Button>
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
            </HStack>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog>
    </>
  );
}
