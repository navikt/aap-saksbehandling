import { VStack } from '@navikt/ds-react';
import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { BehandlingFlytOgTilstand, Under18Grunnlag } from 'lib/types/postmottakTypes';
import { Under18Avklaring } from './Under18Avklaring';
import { Under18ForeldreansvarMedDataFetching } from './Under18ForeldreansvarMedDataFetching';
import { Under18Journalposter } from './Under18Journalposter';

interface Props {
  behandlingsreferanse: string;
  flyt: BehandlingFlytOgTilstand;
  grunnlag: Under18Grunnlag;
}

export const Under18Vurderinger = ({ behandlingsreferanse, flyt, grunnlag }: Props) => {
  const aldersgruppe = grunnlag.aldersgrunnlag?.aldersgruppe;
  const steg = flyt.flyt.find(({ stegGruppe }) => stegGruppe === 'UNDER18')?.steg ?? [];
  const aktivStegIndex = steg.findIndex(({ stegType }) => stegType === flyt.aktivtSteg);
  const readOnly = flyt.visning.readOnly || flyt.behandlingVersjon !== grunnlag.behandling.versjon;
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
                key={`${behandlingsreferanse}-${flyt.behandlingVersjon}-${stegType}`}
                behandlingsreferanse={behandlingsreferanse}
                behandlingsVersjon={flyt.behandlingVersjon}
                grunnlag={grunnlag}
                journalposter={<Under18Journalposter grunnlag={grunnlag} />}
                foreldreansvar={
                  stegType === 'AVKLAR_UNDER18_SAMTYKKE' ? (
                    <StegSuspense>
                      <Under18ForeldreansvarMedDataFetching behandlingsreferanse={behandlingsreferanse} />
                    </StegSuspense>
                  ) : null
                }
                aldersgruppe={aldersgruppe}
                steg={stegType}
                readOnly={
                  readOnly ||
                  grunnlag.behandling.status === 'AVSLUTTET' ||
                  (index > aktivStegIndex && avklaringsbehov.length === 0)
                }
              />
            )
        )}
      {!harAvklaringskort && <Under18Journalposter grunnlag={grunnlag} />}
    </VStack>
  );
};
