import { hentGjeldendeMarkeringerForBehandling } from 'lib/services/oppgaveservice/oppgaveservice';
import {
  hentFatteVedtakGrunnlang,
  hentFlyt,
  hentKvalitetssikringGrunnlag,
  hentMellomlagring,
} from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { isError } from 'lib/utils/api';
import { Behovstype } from 'lib/utils/form';

import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { ToTrinnsvurdering } from 'components/totrinnsvurdering/ToTrinnsvurdering';
import { unleashService } from 'lib/services/unleash/unleashService';
import { skalBrukeNyBeslutter } from 'lib/utils/beslutter';

interface Props {
  behandlingsreferanse: string;
}

export const ToTrinnsvurderingMedDataFetching = async ({ behandlingsreferanse }: Props) => {
  const [fatteVedtakGrunnlag, kvalitetssikringGrunnlag, flyt, markeringer] = await Promise.all([
    hentFatteVedtakGrunnlang(behandlingsreferanse),
    hentKvalitetssikringGrunnlag(behandlingsreferanse),
    hentFlyt(behandlingsreferanse),
    hentGjeldendeMarkeringerForBehandling(behandlingsreferanse),
  ]);

  if (isError(fatteVedtakGrunnlag) || isError(kvalitetssikringGrunnlag) || isError(flyt) || isError(markeringer)) {
    return <ApiException apiResponses={[fatteVedtakGrunnlag, kvalitetssikringGrunnlag, flyt]} />;
  }

  const nyBeslutterKomponentEnabled = skalBrukeNyBeslutter(
    unleashService.isEnabled('NyBeslutterKomponent'),
    flyt.data.visning.typeBehandling
  );
  const visBeslutterKort =
    flyt.data.visning.visBeslutterKort && (!nyBeslutterKomponentEnabled || flyt.data.visning.beslutterReadOnly);
  const erKvalitetssikring = flyt.data.visning.visKvalitetssikringKort && !visBeslutterKort;

  const totalReadOnly = erKvalitetssikring
    ? !kvalitetssikringGrunnlag.data.harTilgangTilÅSaksbehandle || flyt.data.visning.kvalitetssikringReadOnly
    : !fatteVedtakGrunnlag.data.harTilgangTilÅSaksbehandle || flyt.data.visning.beslutterReadOnly;

  const initialMellomlagretVurdering = await hentMellomlagring(
    behandlingsreferanse,
    erKvalitetssikring ? Behovstype.KVALITETSSIKRING_KODE : Behovstype.FATTE_VEDTAK_KODE,
    totalReadOnly,
    !flyt.data.visning.visVentekort
  );

  const hastemarkering = markeringer.data
    .filter((markering) => markering.markeringType === 'HASTER' && markering.hendelseType != 'FJERNET')
    ?.at(0);

  return (
    <>
      {visBeslutterKort && (
        <ToTrinnsvurdering
          grunnlag={fatteVedtakGrunnlag.data}
          erKvalitetssikring={false}
          harTilgangTilÅSaksbehandle={fatteVedtakGrunnlag.data.harTilgangTilÅSaksbehandle}
          behandlingsreferanse={behandlingsreferanse}
          readOnly={flyt.data.visning.beslutterReadOnly}
          initialMellomlagretVurdering={initialMellomlagretVurdering}
          behandlingsversjon={flyt.data.behandlingVersjon}
          kunOppsummering={nyBeslutterKomponentEnabled}
        />
      )}
      {flyt.data.visning.visKvalitetssikringKort && (
        <ToTrinnsvurdering
          grunnlag={kvalitetssikringGrunnlag.data}
          behandlingsreferanse={behandlingsreferanse}
          erKvalitetssikring={true}
          harTilgangTilÅSaksbehandle={kvalitetssikringGrunnlag.data.harTilgangTilÅSaksbehandle}
          readOnly={flyt.data.visning.kvalitetssikringReadOnly}
          initialMellomlagretVurdering={initialMellomlagretVurdering}
          behandlingsversjon={flyt.data.behandlingVersjon}
          hastemarkering={hastemarkering}
        />
      )}
    </>
  );
};
