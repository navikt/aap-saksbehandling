import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { ForeslåVedtakMedDataFetching } from 'components/behandlinger/vedtak/foreslaavedtak/ForeslåVedtakMedDataFetching';
import { GruppeSteg } from 'components/gruppesteg/GruppeSteg';
import { BehandlingFlytOgTilstand } from 'lib/types/types';
import { BeslutterMedDataFetching } from 'components/behandlinger/vedtak/beslutter/BeslutterMedDataFetching';
import { unleashService } from 'lib/services/unleash/unleashService';
import { VilkaarsOppsummeringMedDataFetching } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/VilkaarsOppsummeringMedDataFetching';
import { unleashService } from 'lib/services/unleash/unleashService';

interface Props {
  behandlingsreferanse: string;
  flyt: BehandlingFlytOgTilstand;
}

export const Vedtak = async ({ behandlingsreferanse, flyt }: Props) => {
  const skalViseOppsummmering = unleashService.isEnabled('VilkaarsoppsummeringForeslaaVedtak');
  const nyBeslutterKomponentEnabled = unleashService.isEnabled('NyBeslutterKomponent');

  return (
    <GruppeSteg
      behandlingVersjon={flyt.behandlingVersjon}
      behandlingReferanse={behandlingsreferanse}
      prosessering={flyt.prosessering}
      visning={flyt.visning}
      aktivtSteg={flyt.aktivtSteg}
    >
      <StegSuspense>
        <ForeslåVedtakMedDataFetching
          behandlingVersjon={flyt.behandlingVersjon}
          behandlingsreferanse={behandlingsreferanse}
          readonly={flyt.visning.saksbehandlerReadOnly}
        />
      </StegSuspense>
      {skalViseOppsummmering && (
        <StegSuspense>
          <VilkaarsOppsummeringMedDataFetching behandlingsreferanse={behandlingsreferanse} />
        </StegSuspense>
      )}
      {nyBeslutterKomponentEnabled && (
        <StegSuspense>
          <BeslutterMedDataFetching
            behandlingsreferanse={behandlingsreferanse}
            readOnly={flyt.visning.beslutterReadOnly}
            behandlingsversjon={behandlingVersjon}
            visVentekort={flyt.visning.visVentekort}
          />
        </StegSuspense>
      )}
    </GruppeSteg>
  );
};
