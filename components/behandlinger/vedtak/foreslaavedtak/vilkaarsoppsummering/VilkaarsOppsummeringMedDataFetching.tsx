import { hentVilkårsoppsummering } from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { Vilkårsoppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering';
import { isError } from 'lib/utils/api';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';

interface Props {
  behandlingsreferanse: string;
}

export const VilkaarsOppsummeringMedDataFetching = async ({ behandlingsreferanse }: Props) => {
  const vilkårsoppsummeringResponse = await hentVilkårsoppsummering(behandlingsreferanse);

  if (isError(vilkårsoppsummeringResponse)) {
    return <ApiException apiResponses={[vilkårsoppsummeringResponse]} />;
  }

  return <Vilkårsoppsummering vilkårsoppsummering={vilkårsoppsummeringResponse.data} />;
};
