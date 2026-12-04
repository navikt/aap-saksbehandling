import { HGrid, VStack } from '@navikt/ds-react';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { Beslutt1112 } from 'components/unntaksvurdering/Beslutt1112';
import { SendtTilbakeVarsel } from 'components/unntaksvurdering/SendtTilbakeVarsel';
import { UnntaksvurderingBanner } from 'components/unntaksvurdering/UnntaksvurderingBanner';
import { VurderRelevans } from 'components/unntaksvurdering/VurderRelevans';
import { VurderVilkar } from 'components/unntaksvurdering/VurderVilkar';
import {
  hentRelevansGrunnlag,
  hentVilkarGrunnlag,
  hentVurdering1112,
} from 'lib/services/unntaksvurderingservice/unntaksvurderingservice';
import { isError } from 'lib/utils/api';

const Page = async (props: { params: Promise<{ arenasaksnummer: string; behandlingId: string }> }) => {
  const { arenasaksnummer, behandlingId } = await props.params;

  const [vurdering1112, relevans, vilkar] = await Promise.all([
    hentVurdering1112(arenasaksnummer, behandlingId),
    hentRelevansGrunnlag(arenasaksnummer, behandlingId),
    hentVilkarGrunnlag(arenasaksnummer, behandlingId),
  ]);
  if (isError(vurdering1112) || isError(relevans) || isError(vilkar)) {
    return <ApiException apiResponses={[vurdering1112, relevans, vilkar]} />;
  }

  const kanVurdere = vurdering1112.data.handlinger?.kanVurdere ?? false;
  const kanBeslutte = vurdering1112.data.handlinger?.kanBeslutte ?? false;
  // Styres av lagret relevans, ikke skjemaet: vilkårene skjules først når et nei-svar er lagret
  const lagretRelevans = relevans.data.vurdering?.relevans;
  const visVilkar = lagretRelevans === undefined || lagretRelevans === 'JA';

  return (
    <>
      <UnntaksvurderingBanner person={vurdering1112.data.person} />
      <HGrid columns="4fr 2fr" padding="space-16" gap="space-16" maxWidth="1680px" marginInline="auto">
        <VStack gap="space-16">
          <SendtTilbakeVarsel vurdering1112={vurdering1112.data} />
          <VurderRelevans
            arenasaksnummer={arenasaksnummer}
            behandlingId={behandlingId}
            grunnlag={relevans.data}
            kanVurdere={kanVurdere}
          />
          {visVilkar && (
            <VurderVilkar vurdering1112={vurdering1112.data} grunnlag={vilkar.data} kanVurdere={kanVurdere} />
          )}
          {kanBeslutte && <Beslutt1112 arenasaksnummer={arenasaksnummer} behandlingId={behandlingId} />}
        </VStack>
        {/* Plass til meny med mer informasjon senere */}
        <aside />
      </HGrid>
    </>
  );
};

export default Page;
