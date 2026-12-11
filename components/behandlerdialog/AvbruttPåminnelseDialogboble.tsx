import { BodyShort, Box, Button, Detail, Label, VStack } from '@navikt/ds-react';
import { formatDatoMedMånedsnavn } from 'lib/utils/date';
import { AvbruttPåminnelseDto } from 'lib/types/behandlerdialog';
import { useState } from 'react';
import { loggUmamiBehandlerdialogKlikk } from 'lib/utils/umami/behandlerdialog';
import { clientGjenopptaPåminnelsePåLegeerklæring } from 'lib/clientApi';
import { clientOppdaterPåminnelseForForepørsel } from 'lib/oppgaveClientApi';
import { Alert } from 'components/alert/Alert';
import { isError } from 'lib/utils/api';
import styles from './AvbruttPåminnelseDialogboble.module.css';

interface Props {
  melding: AvbruttPåminnelseDto;
  refetchDialogmeldinger: () => Promise<unknown>;
}

export const AvbruttPåminnelseDialogboble = ({ melding, refetchDialogmeldinger }: Props) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [feilmelding, setFeilmelding] = useState<string | null>(null);

  const {
    avbruttAv,
    avbruttTidspunkt,
    navnBehandler,
    tidspunktOpprinneligForespørsel,
    bestillingId,
    behandlingsReferanse,
  } = melding;

  const gjenopptaPåminnelse = async (bestillingId: string) => {
    loggUmamiBehandlerdialogKlikk('BEHANDLERDIALOG_GJENOPPTA_PÅMINNELSE');
    setLoading(bestillingId);
    try {
      const res = await clientGjenopptaPåminnelsePåLegeerklæring(bestillingId, behandlingsReferanse);

      if (isError(res)) {
        setFeilmelding(res.apiException.message);
        return;
      }
      // Vi oppdaterer tilknyttet oppgave her for å vise riktig påminnelsesinfo i oppgavelisten
      const oppdaterPåminnelseResponse = await clientOppdaterPåminnelseForForepørsel({
        referanse: behandlingsReferanse,
        påminnelseAvbrutt: false,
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
      <VStack gap={'space-4'} align={'end'}>
        <Detail>
          <b>{avbruttAv}</b> {formatDatoMedMånedsnavn(avbruttTidspunkt)}
        </Detail>
        <Box className={styles.avbruttPåminnelseDialogboble}>
          <VStack gap={'space-8'}>
            <VStack gap={'space-4'} align={'start'}>
              <Label size={'small'}>Påminnelse avbrutt</Label>
              <BodyShort
                size={'small'}
              >{`Gjelder forespørsel sendt ${formatDatoMedMånedsnavn(tidspunktOpprinneligForespørsel)} til ${navnBehandler}`}</BodyShort>
              <Button
                loading={loading === bestillingId}
                variant={'tertiary'}
                size={'small'}
                onClick={async () => {
                  await gjenopptaPåminnelse(bestillingId);
                }}
              >
                <BodyShort size={'small'}>Gjenoppta påminnelse</BodyShort>
              </Button>
            </VStack>
          </VStack>
        </Box>
      </VStack>
      {feilmelding && <Alert variant={'error'}>{feilmelding}</Alert>}
    </>
  );
};
