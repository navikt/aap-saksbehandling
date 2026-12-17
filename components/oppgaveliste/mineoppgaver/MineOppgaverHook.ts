import { useDebouncedValue } from 'hooks/useDebouncedValueHook';
import { OppgaveMedKontekst } from 'lib/types/oppgaveTypes';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { erDatoFoerDato } from 'lib/validation/dateValidation';
import { useMemo } from 'react';

import { FormFieldsFilter } from 'components/oppgaveliste/mineoppgaver/MineOppgaver';
import { erPåminnelsenIFortiden } from 'components/forespørselsendtinfoboks/ForespørselSendtInfoboks';

const oppgaveStatus = {
  VENT: (oppgave: OppgaveMedKontekst) => !!oppgave.oppgavelisteTags?.påVentInfo?.påVentTil,
  RETUR_FRA_KVALITETSSIKRER: (oppgave: OppgaveMedKontekst) =>
    oppgave.oppgavelisteTags.returInformasjon?.status === 'RETUR_FRA_KVALITETSSIKRER',
  RETUR_FRA_BESLUTTER: (oppgave: OppgaveMedKontekst) =>
    oppgave.oppgavelisteTags.returInformasjon?.status === 'RETUR_FRA_BESLUTTER',
  RETUR_FRA_VEILEDER: (oppgave: OppgaveMedKontekst) =>
    oppgave.oppgavelisteTags.returInformasjon?.status === 'RETUR_FRA_VEILEDER',
  RETUR_FRA_SAKSBEHANDLER: (oppgave: OppgaveMedKontekst) =>
    oppgave.oppgavelisteTags.returInformasjon?.status === 'RETUR_FRA_SAKSBEHANDLER',
  ER_HASTESAK: (oppgave: OppgaveMedKontekst) =>
    oppgave.oppgavelisteTags.markeringer?.some((it) => it.markeringType === 'HASTER') ?? false,
  VENTEFRIST_UTLØPT: (oppgave: OppgaveMedKontekst) => oppgave.oppgavelisteTags.forrigePåVentInfo != null,
  // TODO: Ta i bruk påminnelseshistorikk her nå det er klart
  FORESPØRSEL_SENDT: (oppgave: OppgaveMedKontekst) =>
    oppgave.oppgavelisteTags.forespørselSendtTilBehandler != null &&
    !erPåminnelsenIFortiden(oppgave.oppgavelisteTags.forespørselSendtTilBehandler?.påminnelseDato) &&
    oppgave.oppgavelisteTags.harMottattDokument == null,
  // TODO: Ta i bruk påminnelseshistorikk her nå det er klart
  PÅMINNELSE_SENDT: (oppgave: OppgaveMedKontekst) =>
    erPåminnelsenIFortiden(oppgave.oppgavelisteTags.forespørselSendtTilBehandler?.påminnelseDato) &&
    !oppgave.oppgavelisteTags.forespørselSendtTilBehandler?.påminnelseAvbrutt &&
    oppgave.oppgavelisteTags.harMottattDokument == null,
  SVAR_MOTTATT: (oppgave: OppgaveMedKontekst) => oppgave.oppgavelisteTags.harMottattDokument != null,
  KLAR_TIL_BEHANDLING: (oppgave: OppgaveMedKontekst) =>
    oppgave.oppgavelisteTags.markeringer?.some((it) => it.markeringType === 'KLAR_TIL_BEHANDLING') ?? false,
} as const;

interface Props {
  oppgaver: OppgaveMedKontekst[];
  filter: FormFieldsFilter;
}

export const useFiltrerteOppgaver = ({ oppgaver, filter }: Props) => {
  const debouncedFilters = useDebouncedValue(filter, 300);
  return useMemo(() => {
    const filtrerOppgave = (oppgave: OppgaveMedKontekst) => {
      const dato = formaterDatoForFrontend(oppgave.behandlingOpprettet);

      const {
        behandlingOpprettetFom,
        behandlingOpprettetTom,
        avklaringsbehov,
        årsaker,
        behandlingstyper,
        statuser,
        tilbakekrevingBeløpFom,
        tilbakekrevingBeløpTom,
      } = debouncedFilters;

      if (behandlingOpprettetFom && !erDatoFoerDato(formaterDatoForFrontend(behandlingOpprettetFom), dato)) {
        return false;
      }

      if (behandlingOpprettetTom && !erDatoFoerDato(dato, formaterDatoForFrontend(behandlingOpprettetTom))) {
        return false;
      }

      if (avklaringsbehov?.length && !avklaringsbehov.includes(oppgave.avklaringsbehovKode)) {
        return false;
      }

      if (årsaker?.length && !oppgave.vurderingsbehov.some((årsak) => årsaker.includes(årsak))) {
        return false;
      }

      if (behandlingstyper?.length && !behandlingstyper.includes(oppgave.behandlingskontekst.behandlingstype)) {
        return false;
      }

      if (tilbakekrevingBeløpFom) {
        const beløp = oppgave.tilbakekrevingsVars?.tilbakekrevings_beløp;
        if (beløp == null || beløp < Number(tilbakekrevingBeløpFom)) {
          return false;
        }
      }

      if (tilbakekrevingBeløpTom) {
        const beløp = oppgave.tilbakekrevingsVars?.tilbakekrevings_beløp;
        if (beløp == null || beløp > Number(tilbakekrevingBeløpTom)) {
          return false;
        }
      }

      return !(
        statuser?.length && !statuser.some((status) => oppgaveStatus[status as keyof typeof oppgaveStatus]?.(oppgave))
      );
    };

    return oppgaver.filter(filtrerOppgave);
  }, [oppgaver, debouncedFilters]);
};
