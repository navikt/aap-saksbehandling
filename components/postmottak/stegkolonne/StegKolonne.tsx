import { hentFlyt, hentUnder18Grunnlag } from 'lib/services/postmottakservice/postmottakservice';
import { StegGruppe } from 'lib/types/postmottakTypes';
import { isError, isSuccess } from 'lib/utils/api';

import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { AvklarSakMedDataFetching } from 'components/postmottak/avklarsak/AvklarSakMedDataFetching';
import { AvklarTemaMedDataFetching } from 'components/postmottak/avklartema/AvklarTemaMedDataFetching';
import { DigitaliserDokumentMedDatafetching } from 'components/postmottak/digitaliserdokument/DigitaliserDokumentMedDatafetching';
import { FullførtOppgaveModal } from 'components/postmottak/fullførtoppgavemodal/FullførtOppgaveModal';
import { OverleveringMedDataFetching } from 'components/postmottak/overlevering/OverleveringMedDataFetching';
import { Under18MedDataFetching } from 'components/postmottak/under18/Under18MedDataFetching';
import { Under18Vurderinger } from 'components/postmottak/under18/Under18Vurderinger';
import { StegSuspense } from 'components/stegsuspense/StegSuspense';

interface Props {
  aktivGruppe: StegGruppe;
  behandlingsreferanse: string;
}

export const StegKolonne = async ({ aktivGruppe, behandlingsreferanse }: Props) => {
  if (['VIDERESEND', 'IVERKSETTES'].includes(aktivGruppe)) {
    const flyt = await hentFlyt(behandlingsreferanse);
    if (isSuccess(flyt)) {
      const nesteBehandlingId = flyt.data.nesteBehandlingId;
      const typeBehandling = flyt.data.visning.typeBehandling;
      const nesteFlyt = nesteBehandlingId ? await hentFlyt(nesteBehandlingId) : undefined;
      if (nesteFlyt && isError(nesteFlyt)) {
        return <ApiException apiResponses={[nesteFlyt]} />;
      }
      const under18Grunnlag =
        typeBehandling === 'Under18' ? await hentUnder18Grunnlag(behandlingsreferanse) : undefined;
      if (under18Grunnlag && isError(under18Grunnlag)) {
        return <ApiException apiResponses={[under18Grunnlag]} />;
      }
      const opprettedeDokumentbehandlinger = under18Grunnlag?.data.søknader.flatMap(
        ({ journalpostId, dokumentbehandling }) =>
          dokumentbehandling ? [{ journalpostId, referanse: dokumentbehandling.referanse }] : []
      );

      return (
        <>
          {under18Grunnlag && (
            <Under18Vurderinger
              behandlingsreferanse={behandlingsreferanse}
              flyt={flyt.data}
              grunnlag={under18Grunnlag.data}
            />
          )}
          <FullførtOppgaveModal
            nesteBehandlingId={nesteBehandlingId}
            nesteTypeBehandling={nesteFlyt?.data.visning.typeBehandling}
            typeBehandling={typeBehandling}
            samtykkeGodkjent={under18Grunnlag?.data.samtykkevurdering?.beggeForeldreSamtykket}
            opprettedeDokumentbehandlinger={opprettedeDokumentbehandlinger}
          />
        </>
      );
    }
  }
  return (
    <>
      {aktivGruppe === 'UNDER18' && (
        <StegSuspense>
          <Under18MedDataFetching behandlingsreferanse={behandlingsreferanse} />
        </StegSuspense>
      )}
      {aktivGruppe === 'AVKLAR_TEMA' && (
        <StegSuspense>
          <AvklarTemaMedDataFetching behandlingsreferanse={behandlingsreferanse} />
        </StegSuspense>
      )}
      {aktivGruppe === 'AVKLAR_SAK' && (
        <StegSuspense>
          <AvklarSakMedDataFetching behandlingsreferanse={behandlingsreferanse} />
        </StegSuspense>
      )}
      {aktivGruppe === 'DIGITALISER' && (
        <StegSuspense>
          <DigitaliserDokumentMedDatafetching behandlingsreferanse={behandlingsreferanse} />
        </StegSuspense>
      )}
      {aktivGruppe === 'OVERLEVER_TIL_FAGSYSTEM' && (
        <StegSuspense>
          <OverleveringMedDataFetching behandlingsreferanse={behandlingsreferanse} />
        </StegSuspense>
      )}
    </>
  );
};
