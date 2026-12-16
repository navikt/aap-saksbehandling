'use client';

import { BehandlingFlytOgTilstand, StegGruppe } from 'lib/types/types';
import { useRouter } from 'next/navigation';
import { Stepper } from '@navikt/ds-react';
import styles from './StegGruppeIndikator.module.css';
import { mapTilSteggruppeTekst } from 'lib/utils/oversettelser';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';

interface Props {
  flytRespons: BehandlingFlytOgTilstand;
  stegGrupperSomSkalVises: StegGruppe[];
}

export const StegGruppeIndikatorAksel = ({ flytRespons, stegGrupperSomSkalVises }: Props) => {
  const router = useRouter();
  const params = useParamsMedType();
  const { saksnummer, behandlingsreferanse, aktivGruppe } = params;
  const stegGrupper = flytRespons.flyt.filter((gruppe) => stegGrupperSomSkalVises.includes(gruppe.stegGruppe));
  const aktivGruppeIStegviser = finnAktivGruppeIStegviser(decodeURI(aktivGruppe), stegGrupperSomSkalVises);
  const activeStepIndex = stegGrupper.findIndex((gruppe) => gruppe.stegGruppe === aktivGruppeIStegviser) + 1;

  return (
    <div className={styles?.stegMenyWrapper}>
      <Stepper orientation={'horizontal'} activeStep={activeStepIndex}>
        {flytRespons.flyt
          .filter((gruppe) => stegGrupperSomSkalVises.includes(gruppe.stegGruppe))
          .map((gruppe) => {
            return (
              <Stepper.Step
                as="button"
                key={gruppe.stegGruppe}
                completed={gruppe.erFullført}
                interactive={gruppe.erFullført || flytRespons.aktivGruppe === gruppe.stegGruppe}
                onClick={() =>
                  router.push(`/saksbehandling/sak/${saksnummer}/${behandlingsreferanse}/${gruppe.stegGruppe}`)
                }
              >
                {mapTilSteggruppeTekst(gruppe.stegGruppe)}
              </Stepper.Step>
            );
          })}
      </Stepper>
    </div>
  );
};

/**
 * Når FATTE_VEDTAK ikke vises som eget steg, hører den til VEDTAK i stegviseren.
 * Flyter uten VEDTAK-gruppe har ingen gruppe å slå den sammen med.
 */
export function finnAktivGruppeIStegviser(aktivGruppe: string, stegGrupperSomSkalVises: StegGruppe[]): string {
  if (
    aktivGruppe === 'FATTE_VEDTAK' &&
    !stegGrupperSomSkalVises.includes('FATTE_VEDTAK') &&
    stegGrupperSomSkalVises.includes('VEDTAK')
  ) {
    return 'VEDTAK';
  }
  return aktivGruppe;
}
