'use client';

import { BodyShort, Button, Label } from '@navikt/ds-react';
import { HourglassBottomFilledIcon } from '@navikt/aksel-icons';
import { PostmottakSettPåVentÅrsaker, StegType, Venteinformasjon } from 'lib/types/postmottakTypes';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { exhaustiveCheck } from 'lib/utils/typescript';
import { SideProsessKort } from 'components/sideprosesskort/SideProsessKort';
import { LøsBehovOgGåTilNesteStegStatusAlert } from 'components/løsbehovoggåtilnestestegstatusalert/LøsBehovOgGåTilNesteStegStatusAlert';
import { usePostmottakLøsBehovOgGåTilNesteSteg } from 'hooks/postmottak/PostmottakLøsBehovOgGåTilNesteStegHook';
import { Behovstype } from 'lib/postmottakForm';

interface Props {
  informasjon?: Venteinformasjon;
  behandlingsreferanse: string;
  behandlingVersjon: number;
  aktivtSteg: StegType;
  readOnly: boolean;
}

export const PostmottakBehandlingPVentKort = ({
  informasjon,
  behandlingsreferanse,
  behandlingVersjon,
  aktivtSteg,
  readOnly,
}: Props) => {
  const { løsBehovOgGåTilNesteSteg, isLoading, status, løsBehovOgGåTilNesteStegError } =
    usePostmottakLøsBehovOgGåTilNesteSteg(aktivtSteg);
  const behovstype = informasjon?.definisjon?.kode;
  const kanÅpnes =
    !readOnly && (behovstype === Behovstype.VENT_PA_UNDER18_SAMTYKKE || behovstype === Behovstype.MANUELT_SATT_PÅ_VENT);

  return (
    <SideProsessKort heading="Behandling på vent" icon={<HourglassBottomFilledIcon aria-hidden />}>
      <div className={'flex-column'}>
        {informasjon && (
          <>
            <div>
              <Label>Begrunnelse</Label>
              <BodyShort>{informasjon?.begrunnelse}</BodyShort>
            </div>
            <div>
              <Label>Frem til</Label>
              <BodyShort>{formaterDatoForFrontend(informasjon?.frist)}</BodyShort>
            </div>
            <div>
              <Label>Årsak</Label>
              <BodyShort>{mapÅrsakerTilString(informasjon.grunn)}</BodyShort>
            </div>
            {kanÅpnes && <BodyShort>Behandlingen er på vent. Vil du åpne den igjen?</BodyShort>}
            <LøsBehovOgGåTilNesteStegStatusAlert
              status={status}
              løsBehovOgGåTilNesteStegError={løsBehovOgGåTilNesteStegError}
            />
            {kanÅpnes && (
              <Button
                type="button"
                loading={isLoading}
                className="fit-content"
                onClick={() =>
                  løsBehovOgGåTilNesteSteg({
                    referanse: behandlingsreferanse,
                    behandlingVersjon,
                    behov: { behovstype },
                  })
                }
              >
                Åpne behandling
              </Button>
            )}
          </>
        )}
      </div>
    </SideProsessKort>
  );
};

function mapÅrsakerTilString(årsak: PostmottakSettPåVentÅrsaker): string {
  switch (årsak) {
    case 'VENTER_PÅ_VURDERING_AV_ROL':
      return 'Venter på vurdering av rådgivende overlege';
    case 'VENTER_PÅ_MEDISINSKE_OPPLYSNINGER':
      return 'Venter på medisinske opplysninger';
    case 'VENTER_PÅ_OPPLYSNINGER':
      return 'Venter på opplysninger';
    case 'VENTER_PÅ_SVAR_FRA_BRUKER':
      return 'Venter på svar fra bruker';
    case 'VENTER_PÅ_OPPLYSNINGER_FRA_UTENLANDSKE_MYNDIGHETER':
      return 'Venter på opplysninger fra utenlandske myndigheter';
    case 'VENTER_PÅ_BEHANDLING_I_GOSYS':
      return 'Venter på behandling i Gosys.';
  }
  exhaustiveCheck(årsak);
}
