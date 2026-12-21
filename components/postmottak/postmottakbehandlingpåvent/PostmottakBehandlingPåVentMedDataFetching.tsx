import { PostmottakBehandlingPVentKort } from 'components/postmottak/postmottakbehandlingpåvent/PostmottakBehandlingPåVentKort';
import { hentVenteInformasjon } from 'lib/services/postmottakservice/postmottakservice';
import { isError } from 'lib/utils/api';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { BehandlingFlytOgTilstand } from 'lib/types/postmottakTypes';

interface Props {
  behandlingsreferanse: string;
  flyt: BehandlingFlytOgTilstand;
}
export const BehandlingPVentMedDataFetching = async ({ behandlingsreferanse, flyt }: Props) => {
  const venteInfo = await hentVenteInformasjon(behandlingsreferanse);
  if (isError(venteInfo)) {
    return <ApiException apiResponses={[venteInfo]} />;
  }

  return (
    <PostmottakBehandlingPVentKort
      informasjon={venteInfo.data}
      behandlingsreferanse={behandlingsreferanse}
      behandlingVersjon={flyt.behandlingVersjon}
      aktivtSteg={flyt.aktivtSteg}
      readOnly={flyt.visning.readOnly}
    />
  );
};
