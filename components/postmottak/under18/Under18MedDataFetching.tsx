import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { hentFlyt, hentUnder18Grunnlag } from 'lib/services/postmottakservice/postmottakservice';
import { isError } from 'lib/utils/api';
import { Under18Vurderinger } from './Under18Vurderinger';

interface Props {
  behandlingsreferanse: string;
}

export const Under18MedDataFetching = async ({ behandlingsreferanse }: Props) => {
  const [flyt, grunnlag] = await Promise.all([
    hentFlyt(behandlingsreferanse),
    hentUnder18Grunnlag(behandlingsreferanse),
  ]);
  if (isError(flyt) || isError(grunnlag)) {
    return <ApiException apiResponses={[flyt, grunnlag]} />;
  }

  return <Under18Vurderinger behandlingsreferanse={behandlingsreferanse} flyt={flyt.data} grunnlag={grunnlag.data} />;
};
