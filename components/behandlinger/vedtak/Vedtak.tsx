import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { ForeslåVedtakMedDataFetching } from 'components/behandlinger/vedtak/foreslaavedtak/ForeslåVedtakMedDataFetching';
import { GruppeSteg } from 'components/gruppesteg/GruppeSteg';
import { BehandlingFlytOgTilstand } from 'lib/types/types';
import { BeslutterMedDataFetching } from 'components/behandlinger/vedtak/beslutter/BeslutterMedDataFetching';
import { unleashService } from 'lib/services/unleash/unleashService';
import { harVedtakGruppe, skalBrukeNyBeslutter } from 'lib/utils/beslutter';
import { VilkaarsOppsummeringMedDataFetching } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/VilkaarsOppsummeringMedDataFetching';

interface Props {
  behandlingsreferanse: string;
  flyt: BehandlingFlytOgTilstand;
}

export const Vedtak = async ({ behandlingsreferanse, flyt }: Props) => {
  const skalViseBeslutter =
    skalBrukeNyBeslutter(unleashService.isEnabled('NyBeslutterKomponent'), flyt.visning.typeBehandling) &&
    flyt.aktivtSteg === 'FATTE_VEDTAK';

  // Klage og aktivitetsplikt har ingen VEDTAK-gruppe og dermed ingen foreslå vedtak-visning
  const skalViseForeslåVedtak = harVedtakGruppe(flyt.flyt);
  const skalViseOppsummmering = unleashService.isEnabled('VilkaarsoppsummeringForeslaaVedtak') && !skalViseBeslutter;

  return (
    <GruppeSteg
      behandlingVersjon={flyt.behandlingVersjon}
      behandlingReferanse={behandlingsreferanse}
      prosessering={flyt.prosessering}
      visning={flyt.visning}
      aktivtSteg={flyt.aktivtSteg}
    >
      {skalViseForeslåVedtak && (
        <StegSuspense>
          <ForeslåVedtakMedDataFetching
            behandlingVersjon={flyt.behandlingVersjon}
            behandlingsreferanse={behandlingsreferanse}
            readonly={flyt.visning.saksbehandlerReadOnly}
          />
        </StegSuspense>
      )}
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
