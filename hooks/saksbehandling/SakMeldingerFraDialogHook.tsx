'use client';

import useSWR from 'swr';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { isError, isSuccess } from 'lib/utils/api';
import { hentAlleDialogmeldingerMedDokumentIdPåSak } from 'lib/clientApi';
import { useRef } from 'react';
import { AvbruttPåminnelseDto, KommendeMeldingDto, MeldingMedType } from 'lib/types/behandlerdialog';

export function useMeldingerFraDialog(): {
  meldinger?: MeldingMedType[];
  avbruttePåminnelser?: AvbruttPåminnelseDto[];
  kommendeMeldinger?: KommendeMeldingDto[];
  isLoading: boolean;
  error?: string;
  refetchDialogmeldingerClient: () => Promise<unknown>;
} {
  const params = useParamsMedType();
  const refreshIntervalRetries = useRef(0);

  if (!params.saksnummer) {
    throw new Error('fant ikke saksnummer');
  }

  const { data, mutate, isLoading } = useSWR(
    `api/dokumentinnhenting/syfo/dialogmeldinger/${params.saksnummer}`,
    () => hentAlleDialogmeldingerMedDokumentIdPåSak(params.saksnummer),
    {
      revalidateOnFocus: true,
      shouldRetryOnError: true,
      // Når vi sender en forespørsel til behandler kan det ta noe tid før vi får svar tilbake fra syfo.
      // Vi legger derfor inn en refreshInterval som sjekker om vi har fått inn dokumentIdListe,
      // sånn at vi kan vise utgående journalført dokument i dialogvinduet.
      refreshInterval: (response) => {
        if (isSuccess(response)) {
          if (response.data.meldinger.some(({ dokumentIdListe }) => dokumentIdListe.length === 0)) {
            refreshIntervalRetries.current += 1;
            if (refreshIntervalRetries.current > 3) {
              return 0;
            }
            return 1000;
          } else {
            return 0;
          }
        }
        return 0;
      },
    }
  );

  const response = isSuccess(data) ? data.data : undefined;

  const avbruttePåminnelser = response?.avbruttePåminnelser.map((avbruttPåminnelse) => ({
    dialogbobleType: 'AVBRUTT_PÅMINNELSE' as const,
    melding: avbruttPåminnelse,
  }));

  const meldinger = response?.meldinger.map((melding) => ({
    dialogbobleType: 'MELDING' as const,
    melding: melding.melding,
    dokumentIdListe: melding.dokumentIdListe,
  }));

  const sammenslåtteMeldinger = [...(meldinger ?? []), ...(avbruttePåminnelser ?? [])];

  const meldingerSortertEtterTidspunkt = sammenslåtteMeldinger.sort((a, b) => {
    const aTidspunkt = a.dialogbobleType === 'MELDING' ? a.melding.opprettetTidspunkt : a.melding.avbruttTidspunkt;
    const bTidspunkt = b.dialogbobleType === 'MELDING' ? b.melding.opprettetTidspunkt : b.melding.avbruttTidspunkt;
    return new Date(aTidspunkt).getTime() - new Date(bTidspunkt).getTime();
  });

  return {
    meldinger: meldingerSortertEtterTidspunkt,
    kommendeMeldinger: response?.kommendeMeldinger,
    isLoading,
    error: isError(data) ? data.apiException.message : undefined,
    refetchDialogmeldingerClient: mutate,
  };
}
