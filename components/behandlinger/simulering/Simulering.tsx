import { GruppeSteg } from 'components/gruppesteg/GruppeSteg';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { hentSimuleringGrunnlag } from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { isError } from 'lib/utils/api';
import { BehandlingFlytOgTilstand } from 'lib/types/types';
import { unleashService } from 'lib/services/unleash/unleashService';
import { Simuleringsresultat } from 'components/behandlinger/simulering/Simuleringsresultat';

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
  // const behandling = await hentBehandling(behandlingsreferanse);
  const res = await hentSimuleringGrunnlag(behandlingsreferanse);
  console.log(res);
  if (isError(res)) {
    return <ApiException apiResponses={[res]} />;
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
        <Simuleringsresultat grunnlag={res.data} />
      </StegSuspense>
    </GruppeSteg>
  );
};
