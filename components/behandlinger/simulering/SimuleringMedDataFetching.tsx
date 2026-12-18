import { Simuleringsresultat } from 'components/behandlinger/simulering/Simuleringsresultat';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { hentSimuleringGrunnlag } from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { isError } from 'lib/utils/api';

interface Props {
  behandlingsreferanse: string;
}

export const SimuleringMedDataFetching = async ({ behandlingsreferanse }: Props) => {
  const grunnlag = await hentSimuleringGrunnlag(behandlingsreferanse);
  if (isError(grunnlag)) {
    return <ApiException apiResponses={[grunnlag]} />;
  }

  return <Simuleringsresultat grunnlag={grunnlag.data} />;
};
