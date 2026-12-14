import { GruppeSteg } from 'components/gruppesteg/GruppeSteg';
import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { BehandlingFlytOgTilstand } from 'lib/types/types';
import { unleashService } from 'lib/services/unleash/unleashService';
import { SimuleringMedDataFetching } from './SimuleringMedDataFetching';

interface Props {
  behandlingsreferanse: string;
  flyt: BehandlingFlytOgTilstand;
}

export const Simulering = async ({ behandlingsreferanse, flyt }: Props) => {
  const simulering = unleashService.isEnabled('SimuleringStegFrontend');
  // TODO: Ref AAP-1325 - Skal skjule simuleringssteget frem til forbedringer er på plass
  if (!simulering) {
    return <div>Simulering er foreløpig under arbeid</div>;
  }

  return (
    <GruppeSteg
      behandlingVersjon={flyt.behandlingVersjon}
      behandlingReferanse={behandlingsreferanse}
      prosessering={flyt.prosessering}
      visning={flyt.visning}
      aktivtSteg={flyt.aktivtSteg}
    >
      <StegSuspense>
        <SimuleringMedDataFetching behandlingsreferanse={behandlingsreferanse} />
      </StegSuspense>
    </GruppeSteg>
  );
};
