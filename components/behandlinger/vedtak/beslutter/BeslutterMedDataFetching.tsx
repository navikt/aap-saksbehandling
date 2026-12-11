import { Beslutter } from 'components/behandlinger/vedtak/beslutter/Beslutter';
import {
  hentFatteVedtakGrunnlang,
  hentMellomlagring,
  hentVilkårsoppsummering,
} from 'lib/services/saksbehandlingservice/saksbehandlingService';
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
  const [grunnlag, vilkårsoppsummering] = await Promise.all([
    hentFatteVedtakGrunnlang(behandlingsreferanse),
    hentVilkårsoppsummering(behandlingsreferanse),
  ]);

  if (isError(grunnlag) || isError(vilkårsoppsummering)) {
    return <ApiException apiResponses={[grunnlag, vilkårsoppsummering]} />;
  }

  const totalReadOnly = readOnly || !grunnlag.data.harTilgangTilÅSaksbehandle;
  const initialMellomlagretVurdering = await hentMellomlagring(
    behandlingsreferanse,
    Behovstype.FATTE_VEDTAK_KODE,
    totalReadOnly,
    !visVentekort
  );

  return (
    <Beslutter
      grunnlag={grunnlag.data}
      readOnly={totalReadOnly}
      behandlingsversjon={behandlingsversjon}
      initialMellomlagretVurdering={initialMellomlagretVurdering}
      vilkårsoppsummering={vilkårsoppsummering.data}
    />
  );
};
