import { ApiException } from 'components/saksbehandling/apiexception/ApiException';
import {
  hentMellomlagring,
  hentSøknadOmUtenlandsoppholdGrunnlag,
} from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { isError } from 'lib/utils/api';
import { Behovstype } from 'lib/utils/form';
import { StegData } from 'lib/utils/steg';

import { UtenlandsoppholdSplitVindu } from 'components/behandlinger/utenlandsopphold/UtenlandsoppholdSplitVindu';
import { VurderSøknadUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VurderSøknadUtenlandsopphold';

interface Props {
  behandlingsreferanse: string;
  stegData: StegData;
}

export const VurderSøknadUtenlandsoppholdMedDataFetching = async ({ behandlingsreferanse, stegData }: Props) => {
  const grunnlag = await hentSøknadOmUtenlandsoppholdGrunnlag(behandlingsreferanse);

  if (isError(grunnlag)) {
    return <ApiException apiResponses={[grunnlag]} />;
  }

  const readOnly = stegData.readOnly || !grunnlag.data.harTilgangTilÅSaksbehandle;
  const initialMellomlagretVurdering = await hentMellomlagring(
    behandlingsreferanse,
    Behovstype.VURDER_SØKNAD_UTENLANDSOPPHOLD_KODE,
    readOnly,
    stegData.erIkkePåVent
  );

  return (
    <UtenlandsoppholdSplitVindu
      journalpostId={grunnlag.data.journalpostId ?? null}
      behandledeJournalpostIder={grunnlag.data.behandledeSøknaderOmUtenlandsoppholdJournalpostIder}
    >
      <VurderSøknadUtenlandsopphold
        grunnlag={grunnlag.data}
        initialMellomlagretVurdering={initialMellomlagretVurdering}
        behandlingVersjon={stegData.behandlingVersjon}
        readOnly={readOnly}
      />
    </UtenlandsoppholdSplitVindu>
  );
};
