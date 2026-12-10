import { VStack } from '@navikt/ds-react';
import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { hentFlyt, hentUnder18Grunnlag } from 'lib/services/postmottakservice/postmottakservice';
import { isError } from 'lib/utils/api';
import { Under18Avklaring } from './Under18Avklaring';
import { Under18ForeldreansvarMedDataFetching } from './Under18ForeldreansvarMedDataFetching';
import { Under18Journalposter } from './Under18Journalposter';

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

  const aldersgruppe = grunnlag.data.aldersgrunnlag?.aldersgruppe;
  const steg = flyt.data.flyt.find(({ stegGruppe }) => stegGruppe === 'UNDER18')?.steg ?? [];
  const aktivStegIndex = steg.findIndex(({ stegType }) => stegType === flyt.data.aktivtSteg);
  const readOnly = flyt.data.visning.readOnly || flyt.data.behandlingVersjon !== grunnlag.data.behandling.versjon;
  const harAvklaringskort =
    aldersgruppe &&
    steg.some(
      ({ stegType }) => stegType === (aldersgruppe === 'SAMTYKKE' ? 'AVKLAR_UNDER18_SAMTYKKE' : 'AVKLAR_UNDER18')
    );
  return (
    <VStack gap="space-16">
      {aldersgruppe &&
        steg.map(
          ({ stegType, avklaringsbehov }, index) =>
            (stegType === 'AVKLAR_UNDER18' ||
              (stegType === 'AVKLAR_UNDER18_SAMTYKKE' && aldersgruppe === 'SAMTYKKE')) && (
              <Under18Avklaring
                key={`${behandlingsreferanse}-${flyt.data.behandlingVersjon}-${stegType}`}
                behandlingsreferanse={behandlingsreferanse}
                behandlingsVersjon={flyt.data.behandlingVersjon}
                grunnlag={grunnlag.data}
                journalposter={<Under18Journalposter grunnlag={grunnlag.data} />}
                foreldreansvar={
                  stegType === 'AVKLAR_UNDER18_SAMTYKKE' ? (
                    <StegSuspense>
                      <Under18ForeldreansvarMedDataFetching behandlingsreferanse={behandlingsreferanse} />
                    </StegSuspense>
                  ) : null
                }
                aldersgruppe={aldersgruppe}
                steg={stegType}
                readOnly={readOnly || (index > aktivStegIndex && avklaringsbehov.length === 0)}
              />
            )
        )}
      {!harAvklaringskort && <Under18Journalposter grunnlag={grunnlag.data} />}
    </VStack>
  );
};
