import { Suspense } from 'react';
import { Skeleton } from '@navikt/ds-react';
import { Beslutter } from 'components/behandlinger/vedtak/beslutter/Beslutter';
import { OppsummeringMedDataFetching } from 'components/behandlinger/vedtak/beslutter/oppsummering/OppsummeringMedDataFetching';
import { hentFatteVedtakGrunnlang, hentMellomlagring } from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { isError } from 'lib/utils/api';
import { Behovstype } from 'lib/utils/form';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';

interface Props {
  behandlingsreferanse: string;
  readOnly: boolean;
  behandlingsversjon: number;
  visVentekort: boolean;
}

export const BeslutterMedDataFetching = async ({
  behandlingsreferanse,
  readOnly,
  behandlingsversjon,
  visVentekort,
}: Props) => {
  const grunnlag = await hentFatteVedtakGrunnlang(behandlingsreferanse);

  if (isError(grunnlag)) {
    return <ApiException apiResponses={[grunnlag]} />;
  }

  const initialMellomlagretVurdering = await hentMellomlagring(
    behandlingsreferanse,
    Behovstype.FATTE_VEDTAK_KODE,
    readOnly || !grunnlag.data.harTilgangTilÅSaksbehandle,
    !visVentekort
  );

  const oppsummeringer = Object.fromEntries(
    grunnlag.data.vurderinger.map(({ definisjon }) => [
      definisjon,
      <Suspense key={definisjon} fallback={<Skeleton variant={'rectangle'} height={80} />}>
        <OppsummeringMedDataFetching behandlingsreferanse={behandlingsreferanse} definisjon={definisjon} />
      </Suspense>,
    ])
  );

  return (
    <Beslutter
      grunnlag={grunnlag.data}
      readOnly={readOnly}
      behandlingsversjon={behandlingsversjon}
      oppsummeringer={oppsummeringer}
      initialMellomlagretVurdering={initialMellomlagretVurdering}
    />
  );
};
