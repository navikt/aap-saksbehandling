import { hentFlyt } from 'lib/services/saksbehandlingservice/saksbehandlingService';

import { redirect } from 'next/navigation';
import { isError } from 'lib/utils/api';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { unleashService } from 'lib/services/unleash/unleashService';
import { skalBrukeNyBeslutter } from 'lib/utils/beslutter';

const Page = async (props: { params: Promise<{ saksnummer: string; behandlingsreferanse: string }> }) => {
  const { saksnummer, behandlingsreferanse } = await props.params;
  const flyt = await hentFlyt(behandlingsreferanse);

  if (isError(flyt)) {
    return <ApiException apiResponses={[flyt]} />;
  }

  const skalHoppeOverVurdertGruppe =
    skalBrukeNyBeslutter(unleashService.isEnabled('NyBeslutterKomponent'), flyt.data.visning.typeBehandling) &&
    flyt.data.aktivtSteg === 'FATTE_VEDTAK';

  /**
   * vurdertGruppe er første manuelle vurdering som har blitt gjort som skal totrinnsvurderes.
   * F.eks hvis Student steget er første vurdering som er gjort i behandlingen så vil vurdertGruppe være satt til Student når man kommer til besluttersteget
   * Med ny beslutterkomponent vises vilkårene i besluttersteget, så da hopper vi over redirecten der. Kvalitetssikrer redirectes som før.
   */
  if (!skalHoppeOverVurdertGruppe && flyt.data.vurdertGruppe && flyt.data.vurdertSteg) {
    redirect(
      `/saksbehandling/sak/${saksnummer}/${behandlingsreferanse}/${flyt.data.vurdertGruppe}/#${flyt.data.vurdertSteg}`
    );
  } else {
    redirect(`/saksbehandling/sak/${saksnummer}/${behandlingsreferanse}/${flyt.data.aktivGruppe}`);
  }
};

export default Page;
