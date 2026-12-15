import { GruppeSteg } from 'components/gruppesteg/GruppeSteg';
import { StegSuspense } from 'components/stegsuspense/StegSuspense';
import { VurderSøknadUtenlandsoppholdMedDataFetching } from 'components/behandlinger/utenlandsopphold/VurderSøknadUtenlandsoppholdMedDataFetching';
import { BehandlingFlytOgTilstand } from 'lib/types/types';
import { getStegData } from 'lib/utils/steg';

interface Props {
  behandlingsreferanse: string;
  flyt: BehandlingFlytOgTilstand;
}

export const Utenlandsopphold = ({ behandlingsreferanse, flyt }: Props) => {
  const stegData = getStegData('SØKNAD_UTENLANDSOPPHOLD', 'VURDER_SØKNAD_UTENLANDSOPPHOLD', flyt);

  return (
    <GruppeSteg
      prosessering={flyt.prosessering}
      visning={flyt.visning}
      behandlingReferanse={behandlingsreferanse}
      behandlingVersjon={flyt.behandlingVersjon}
      aktivtSteg={flyt.aktivtSteg}
    >
      <StegSuspense>
        <VurderSøknadUtenlandsoppholdMedDataFetching behandlingsreferanse={behandlingsreferanse} stegData={stegData} />
      </StegSuspense>
    </GruppeSteg>
  );
};
