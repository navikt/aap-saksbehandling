import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { Detail, HStack, Label, Link, Loader, VStack } from '@navikt/ds-react';
import { KommendeMelding } from 'components/behandlerdialog/KommendeMelding';
import { Alert } from '../alert/Alert';
import { KommendeMeldingDto, MeldingMedType } from 'lib/types/behandlerdialog';
import { Dialogboble } from 'components/behandlerdialog/Dialogboble';
import { AvbruttPåminnelseDialogboble } from 'components/behandlerdialog/AvbruttPåminnelseDialogboble';
import styles from 'components/behandlerdialog/Behandlerdialog.module.css';

interface Props {
  behandlingsreferanse: string;
  meldinger: MeldingMedType[] | undefined;
  kommendeMeldinger: KommendeMeldingDto[] | undefined;
  isLoading: boolean;
  error: string | undefined;
  refetchDialogmeldingerClient: () => Promise<unknown>;
}

export const Behandlerdialog = ({
  behandlingsreferanse,
  meldinger,
  kommendeMeldinger,
  isLoading,
  error,
  refetchDialogmeldingerClient,
}: Props) => {
  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  const visKommendeMeldinger =
    kommendeMeldinger &&
    kommendeMeldinger.length > 0 &&
    kommendeMeldinger.filter((kommendeMelding) => !kommendeMelding.påminnelseErAvbrutt).length > 0;

  return (
    <section>
      <VStack>
        <Label>Dialog med behandler</Label>
        <Link
          href="https://navno.sharepoint.com/sites/fag-og-ytelser-radgivende-legetjeneste/SitePages/Felles-rutine-for-innhenting-av-helseopplysninger.aspx"
          target="_blank"
          rel="noopener noreferrer"
        >
          Rutiner for innhenting av helseopplysninger <ExternalLinkIcon />
        </Link>
      </VStack>

      {isLoading && <Loader size="large" />}

      {!isLoading && (
        <VStack gap={'space-20'} className={styles.meldingervindu}>
          <VStack gap={'space-20'} className={styles.meldingervinduInnhold}>
            {meldinger?.map((meldingMedType) => {
              if (meldingMedType.dialogbobleType === 'MELDING') {
                return (
                  <Dialogboble
                    key={`melding-${meldingMedType.melding.dialogmeldingId}`}
                    melding={meldingMedType.melding}
                    dokumentInfoIdListe={meldingMedType.dokumentIdListe}
                    behandlingsreferanse={behandlingsreferanse}
                    refetchDialogmeldinger={refetchDialogmeldingerClient}
                  />
                );
              }
              if (meldingMedType.dialogbobleType === 'AVBRUTT_PÅMINNELSE') {
                return (
                  <AvbruttPåminnelseDialogboble
                    key={`avbrutt-${meldingMedType.melding.bestillingId}`}
                    melding={meldingMedType.melding}
                    refetchDialogmeldinger={refetchDialogmeldingerClient}
                  />
                );
              }
            })}
          </VStack>
        </VStack>
      )}

      {visKommendeMeldinger && (
        <VStack>
          <HStack gap={'space-12'} align={'center'}>
            <span className={styles.stipletLinjeKommendeMeldinger} />
            <Detail className={styles.stipletLinjeTekst}>Kommende</Detail>
            <span className={styles.stipletLinjeKommendeMeldinger} />
          </HStack>
          {kommendeMeldinger
            .filter((kommendeMelding) => !kommendeMelding.påminnelseErAvbrutt)
            .map((melding) => (
              <KommendeMelding
                key={`kommende-${melding.bestillingId}`}
                melding={melding}
                behandlingsreferanse={behandlingsreferanse}
                refetchDialogmeldinger={refetchDialogmeldingerClient}
              />
            ))}
        </VStack>
      )}
    </section>
  );
};
