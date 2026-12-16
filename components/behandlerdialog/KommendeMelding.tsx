import { BodyShort, Box, Button, Detail, HStack, Label, VStack } from '@navikt/ds-react';
import { XMarkOctagonIcon } from '@navikt/aksel-icons';
import { formatDatoMedMånedsnavn } from 'lib/utils/date';
import { clientAvbrytPåminnelsePåLegeerklæring } from 'lib/clientApi';
import { useState } from 'react';
import { Alert } from '../alert/Alert';
import { isError } from 'lib/utils/api';
import { clientOppdaterPåminnelseForForepørsel } from 'lib/oppgaveClientApi';
import { loggUmamiBehandlerdialogKlikk } from 'lib/utils/umami/behandlerdialog';
import { KommendeMeldingDto } from 'lib/types/behandlerdialog';
import styles from 'components/behandlerdialog/KommendeMelding.module.css';

interface Props {
  melding: KommendeMeldingDto;
  behandlingsreferanse: string;
  refetchDialogmeldinger: () => Promise<unknown>;
}

export const KommendeMelding = ({ melding, behandlingsreferanse, refetchDialogmeldinger }: Props) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [feilmelding, setFeilmelding] = useState<string | null>(null);

  const avbrytPåminnelse = async (kommendeMelding: KommendeMeldingDto) => {
    loggUmamiBehandlerdialogKlikk('BEHANDLERDIALOG_AVBRYT_PÅMINNELSE');
    setLoading(kommendeMelding.bestillingId);
    try {
      const res = await clientAvbrytPåminnelsePåLegeerklæring(kommendeMelding.bestillingId, behandlingsreferanse);

      if (isError(res)) {
        setFeilmelding(res.apiException.message);
        return;
      }
      // Vi oppdaterer tilknyttet oppgave her for å vise riktig påminnelsesinfo i oppgavelisten
      const oppdaterPåminnelseResponse = await clientOppdaterPåminnelseForForepørsel({
        referanse: behandlingsreferanse,
        påminnelseDato: kommendeMelding.påminnelseDato,
        påminnelseAvbrutt: true,
      });
      if (isError(oppdaterPåminnelseResponse)) {
        setFeilmelding(oppdaterPåminnelseResponse.apiException.message);
        return;
      }
      setFeilmelding(null);
      await refetchDialogmeldinger();
    } finally {
      setLoading(null);
    }
  };

  return (
    <>
      <VStack gap={'space-4'} align={'end'} className={styles.kommendeMeldingWrapper}>
        <Detail align={'end'}>Blir sendt automatisk {formatDatoMedMånedsnavn(melding.påminnelseDato ?? '')}</Detail>
        <Box className={styles.kommendeMelding}>
          <VStack gap={'space-8'}>
            <VStack gap={'space-4'}>
              <Detail>{`Til ${melding.behandlerNavn}`}</Detail>
              <Label size={'small'}>Automatisk påminnelse</Label>
              <BodyShort
                size={'small'}
              >{`Sendes til behandler dersom svar ikke er mottatt innen ${formatDatoMedMånedsnavn(melding.påminnelseDato ?? '')}.`}</BodyShort>
            </VStack>
            <Box>
              <HStack align={'center'} gap={'space-4'}>
                <Button
                  loading={loading === melding.bestillingId}
                  variant={'tertiary'}
                  icon={<XMarkOctagonIcon fontSize="1.2rem" aria-hidden />}
                  size={'small'}
                  onClick={async () => {
                    await avbrytPåminnelse(melding);
                  }}
                >
                  <BodyShort size={'small'}>Avbryt påminnelse</BodyShort>
                </Button>
              </HStack>
            </Box>
          </VStack>
        </Box>
      </VStack>
      {feilmelding && <Alert variant={'error'}>{feilmelding}</Alert>}
    </>
  );
};
