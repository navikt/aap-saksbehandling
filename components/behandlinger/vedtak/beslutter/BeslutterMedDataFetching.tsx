import { ReactNode, Suspense } from 'react';
import { Skeleton } from '@navikt/ds-react';
import { AvklaringsbehovKode } from 'lib/types/types';
import { Beslutter } from 'components/behandlinger/vedtak/beslutter/Beslutter';
import { OppsummeringMedDataFetching } from 'components/behandlinger/vedtak/beslutter/oppsummering/OppsummeringMedDataFetching';
import { hentFatteVedtakGrunnlang } from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { isError } from 'lib/utils/api';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';

interface Props {
  behandlingsreferanse: string;
  readOnly: boolean;
  behandlingsversjon: number;
}

export const BeslutterMedDataFetching = async ({ behandlingsreferanse, readOnly, behandlingsversjon }: Props) => {
  const grunnlag = await hentFatteVedtakGrunnlang(behandlingsreferanse);

  if (isError(grunnlag)) {
    return <ApiException apiResponses={[grunnlag]} />;
  }

  const oppsummeringer = Object.fromEntries(
    grunnlag.data.vurderinger.map(({ definisjon }) => [
      definisjon,
      <Suspense key={definisjon} fallback={<Skeleton variant={'rectangle'} height={80} />}>
        <OppsummeringMedDataFetching behandlingsreferanse={behandlingsreferanse} definisjon={definisjon} />
      </Suspense>,
    ])
  ) as Partial<Record<AvklaringsbehovKode, ReactNode>>;

  return (
    <Beslutter
      grunnlag={grunnlag.data}
      readOnly={readOnly}
      behandlingsversjon={behandlingsversjon}
      oppsummeringer={oppsummeringer}
    />
  );
};
