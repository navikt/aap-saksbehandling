import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { hentUnder18Foreldreansvar } from 'lib/services/postmottakservice/postmottakservice';
import { isError } from 'lib/utils/api';
import { Under18Foreldreansvar } from './Under18Foreldreansvar';

export async function Under18ForeldreansvarMedDataFetching({ behandlingsreferanse }: { behandlingsreferanse: string }) {
  const foreldreansvar = await hentUnder18Foreldreansvar(behandlingsreferanse);
  if (isError(foreldreansvar)) {
    return <ApiException apiResponses={[foreldreansvar]} />;
  }

  const lesbartForeldreansvar = foreldreansvar.data.map((forelder) =>
    forelder.harLesetilgang ? forelder : { ansvar: forelder.ansvar, harLesetilgang: false, bostedsadresser: [] }
  );
  return <Under18Foreldreansvar foreldreansvar={lesbartForeldreansvar} />;
}
