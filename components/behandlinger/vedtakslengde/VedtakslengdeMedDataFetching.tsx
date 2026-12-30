import {
  hentBehandling,
  hentMellomlagring,
  hentVedtakslengdeGrunnlag,
} from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { isError } from 'lib/utils/api';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { VedtakslengdeSteg } from 'components/behandlinger/vedtakslengde/VedtakslengdeSteg';
import { VedtakslengdeBeslutningSteg } from 'components/behandlinger/vedtakslengde/VedtakslengdeBeslutningSteg';
import { Behovstype } from 'lib/utils/form';

interface Props {
  behandlingsreferanse: string;
  behandlingVersjon: number;
  readOnly: boolean;
  erIkkePåVent: boolean;
}

export const VedtakslengdeMedDataFetching = async ({
  behandlingsreferanse,
  behandlingVersjon,
  readOnly,
  erIkkePåVent,
}: Props) => {
  const [grunnlag, behandling] = await Promise.all([
    hentVedtakslengdeGrunnlag(behandlingsreferanse),
    hentBehandling(behandlingsreferanse),
  ]);

  if (isError(grunnlag)) {
    return <ApiException apiResponses={[grunnlag]} />;
  }

  const totalReadOnly = readOnly || !grunnlag.data.harTilgangTilÅSaksbehandle;
  const initialMellomlagretVurdering = await hentMellomlagring(
    behandlingsreferanse,
    Behovstype.FASTSETT_VEDTAKSLENGDE,
    totalReadOnly,
    erIkkePåVent
  );

  const erVedtakslengdeManuelt =
    behandling.type === 'SUCCESS' &&
    behandling.data.vurderingsbehovOgÅrsaker.some(
      (behovOgÅrsak) =>
        behovOgÅrsak.årsak === 'UTVID_VEDTAKSLENGDE' &&
        behovOgÅrsak.vurderingsbehov.some((x) => x.type === 'VEDTAKSLENGDE_MANUELT')
    );

  // Backend returnerer bare beslutninger når toggelen VedtakslengdeBeslutninger er på
  const Steg = grunnlag.data.beslutninger ? VedtakslengdeBeslutningSteg : VedtakslengdeSteg;

  return (
    <Steg
      grunnlag={grunnlag.data}
      behandlingVersjon={behandlingVersjon}
      readOnly={totalReadOnly}
      initialMellomlagretVurdering={initialMellomlagretVurdering}
      erVedtakslengdeManuelt={erVedtakslengdeManuelt}
    />
  );
};
