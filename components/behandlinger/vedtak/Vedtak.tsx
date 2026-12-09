import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { ForeslåVedtakMedDataFetching } from 'components/behandlinger/vedtak/foreslaavedtak/ForeslåVedtakMedDataFetching';
import { GruppeSteg } from 'components/gruppesteg/GruppeSteg';
import { BehandlingFlytOgTilstand } from 'lib/types/types';
import { BeslutterMedDataFetching } from 'components/behandlinger/vedtak/beslutter/BeslutterMedDataFetching';
import { unleashService } from 'lib/services/unleash/unleashService';
import { VilkaarsOppsummeringMedDataFetching } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/VilkaarsOppsummeringMedDataFetching';

interface Props {
  behandlingsreferanse: string;
  flyt: BehandlingFlytOgTilstand;
}

export const Vedtak = async ({ behandlingsreferanse, flyt }: Props) => {
  const aktivtSteg = flyt.aktivtSteg;
  const skalViseBeslutter = unleashService.isEnabled('NyBeslutterKomponent') && aktivtSteg === 'FATTE_VEDTAK';
  const skalViseOppsummmering =
    unleashService.isEnabled('VilkaarsoppsummeringForeslaaVedtak') && aktivtSteg === 'FORESLÅ_VEDTAK';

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
      {skalViseBeslutter && (
        <StegSuspense>
          <BeslutterMedDataFetching
            behandlingsreferanse={behandlingsreferanse}
            readOnly={flyt.visning.beslutterReadOnly}
            behandlingsversjon={flyt.behandlingVersjon}
            visVentekort={flyt.visning.visVentekort}
          />
        </StegSuspense>
      )}
    </GruppeSteg>
  );
};
