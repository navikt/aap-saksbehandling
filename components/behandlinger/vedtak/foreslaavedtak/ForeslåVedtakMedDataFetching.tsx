import { ForeslåVedtak } from 'components/behandlinger/vedtak/foreslaavedtak/ForeslåVedtak';
import { isError, isSuccess } from 'lib/utils/api';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import {
  hentForeløpigBehandlingsutfall,
  hentForeslåVedtakGrunnlag,
  hentSamordningGraderingGrunnlag,
  hentVilkårsoppsummering,
} from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { Heading, VStack } from '@navikt/ds-react';
import { Vilkårsoppsummering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/Vilkårsoppsummering';
import { unleashService } from 'lib/services/unleash/unleashService';

interface Props {
  behandlingsreferanse: string;
  behandlingVersjon: number;
  readonly: boolean;
}

export const ForeslåVedtakMedDataFetching = async ({ behandlingVersjon, behandlingsreferanse, readonly }: Props) => {
  const visVilkårsoppsummering = unleashService.isEnabled('VilkaarsoppsummeringForeslaaVedtak');
  const [grunnlag, vilkårsoppsummeringResponse, foreløpigBehandlingsutfallResponse, samordningGrunnlagResponse] =
    await Promise.all([
      hentForeslåVedtakGrunnlag(behandlingsreferanse),
      visVilkårsoppsummering ? hentVilkårsoppsummering(behandlingsreferanse) : Promise.resolve(undefined),
      visVilkårsoppsummering
        ? hentForeløpigBehandlingsutfall(behandlingsreferanse, 'SYKDOMSVURDERING_BREV', 'VURDER_ALDER').catch(
            () => undefined
          )
        : Promise.resolve(undefined),
      visVilkårsoppsummering
        ? hentSamordningGraderingGrunnlag(behandlingsreferanse).catch(() => undefined)
        : Promise.resolve(undefined),
    ]);
  if (isError(grunnlag) || isError(vilkårsoppsummeringResponse)) {
    return <ApiException apiResponses={[grunnlag, vilkårsoppsummeringResponse].filter(isError)} />;
  }

  const visRettighetsperiodeOverskrift = unleashService.isEnabled('VedtaksperiodeBeslutter');

  return (
    <VStack gap="space-20">
      <VStack gap="space-8">
        {visRettighetsperiodeOverskrift && (
          <Heading level="2" size="medium">
            Rettighetsperiode
          </Heading>
        )}
        <ForeslåVedtak
          behandlingVersjon={behandlingVersjon}
          readOnly={readonly || !grunnlag.data.harTilgangTilÅSaksbehandle}
          grunnlag={grunnlag.data}
        />
      </VStack>
      <Vilkårsoppsummering
        vilkårsoppsummering={isSuccess(vilkårsoppsummeringResponse) ? vilkårsoppsummeringResponse.data : undefined}
        foreløpigBehandlingsutfall={
          isSuccess(foreløpigBehandlingsutfallResponse) ? foreløpigBehandlingsutfallResponse.data : undefined
        }
        samordningGrunnlag={isSuccess(samordningGrunnlagResponse) ? samordningGrunnlagResponse.data : undefined}
      />
    </VStack>
  );
};
