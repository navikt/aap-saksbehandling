import {
  hentForeløpigBehandlingsutfall,
  hentSamordningGraderingGrunnlag,
  hentVilkårsoppsummering,
} from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { Vilkårsoppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering';
import { isError } from 'lib/utils/api';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';

interface Props {
  behandlingsreferanse: string;
}

export const VilkaarsOppsummeringMedDataFetching = async ({ behandlingsreferanse }: Props) => {
  const [vilkårsoppsummeringResponse, foreløpigBehandlingsutfallResponse, samordningGrunnlagResponse] =
    await Promise.all([
      hentVilkårsoppsummering(behandlingsreferanse),
      hentForeløpigBehandlingsutfall(behandlingsreferanse, 'SYKDOMSVURDERING_BREV', 'VURDER_ALDER'),
      hentSamordningGraderingGrunnlag(behandlingsreferanse),
    ]);

  if (
    isError(vilkårsoppsummeringResponse) ||
    isError(foreløpigBehandlingsutfallResponse) ||
    isError(samordningGrunnlagResponse)
  ) {
    return (
      <ApiException
        apiResponses={[vilkårsoppsummeringResponse, foreløpigBehandlingsutfallResponse, samordningGrunnlagResponse]}
      />
    );
  }

  return (
    <Vilkårsoppsummering
      vilkårsoppsummering={vilkårsoppsummeringResponse.data}
      foreløpigBehandlingsutfall={foreløpigBehandlingsutfallResponse.data}
      samordningGrunnlag={samordningGrunnlagResponse.data}
    />
  );
};
