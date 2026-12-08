'use client';

import { ChevronRightIcon } from '@navikt/aksel-icons';
import { BodyShort, CopyButton, HStack, Label, Link, Tag } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { FlerePersonerVarsel } from 'components/flerepersonervarsel/FlerePersonerVarsel';
import { useInnloggetBruker } from 'hooks/BrukerHook';
import { useSakPersonInformasjon } from 'hooks/saksbehandling/SakPersoninformasjonHook';
import { OppgaveVisningsinformasjon } from 'lib/types/oppgaveTypes';
import {
  BehandlingEgenskaper,
  DetaljertBehandling,
  FlytGruppe,
  FlytVisning,
  SaksInfo as SaksInfoType,
} from 'lib/types/types';
import { Adressebeskyttelsesgrad } from 'lib/utils/adressebeskyttelse';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { storForbokstavIHvertOrd } from 'lib/utils/string';
import { useState } from 'react';

import { AdressebeskyttelseStatus } from 'components/adressebeskyttelsestatus/AdressebeskyttelseStatus';
import { ArenaStatus } from 'components/arenastatus/ArenaStatus';
import { Behandlingsstatus } from 'components/behandlingsstatus/Behandlingsstatus';
import { MigrertFraArenaStatus } from 'components/migrertfraarenastatus/MigrertFraArenaStatus';
import { KantIKantMedArenaStatus } from 'components/kantikantmedarenastatus/KantIKantMedArenaStatus';
import { MarkeringInfoboks } from 'components/markeringinfoboks/MarkeringInfoboks';
import { OppgaveStatus, OppgaveStatusType } from 'components/oppgavestatus/OppgaveStatus';
import { ReturStatus } from 'components/returstatus/ReturStatus';
import { SaksmenyDropdown } from 'components/saksinfobanner/SaksmenyDropdown';
import { SvarFraBehandler } from 'components/saksinfobanner/svarfrabehandler/SvarFraBehandler';

import { UtløptVentefristBoks } from '../oppgaveliste/utløptventefristboks/UtløptVentefristBoks';
import styles from './SaksinfoBanner.module.css';
import { kalkulerAlder } from 'components/behandlinger/alder/Alder';
import { UførevedtakInfoBoks } from '../oppgaveliste/uførevedtakBoks/UførevedtakInfoBoks';
import { useGosysOppgaverForPerson } from 'hooks/saksbehandling/GosysOppgaverForPersonHook';
import { GosysOppgaverPopOver } from 'components/saksinfobanner/gosysoppgaverpopover/GosysOppgaverPopOver';
import { ForespørselSendtInfoboks } from 'components/forespørselsendtinfoboks/ForespørselSendtInfoboks';

interface Props {
  sak: SaksInfoType;
  behandling?: DetaljertBehandling;
  oppgaveVisningsinfo?: OppgaveVisningsinformasjon;
  flyt?: FlytGruppe[];
  visning?: FlytVisning;
  behandlingEgenskaper?: BehandlingEgenskaper;
}

export const SaksinfoBanner = ({
  sak,
  behandling,
  oppgaveVisningsinfo,
  flyt,
  visning,
  behandlingEgenskaper,
}: Props) => {
  const brukerInformasjon = useInnloggetBruker();
  const { personInformasjon: personInformasjon } = useSakPersonInformasjon();
  const { oppgaver, antallTreff } = useGosysOppgaverForPerson();
  const [visHarUlesteDokumenter, settVisHarUlesteDokumenter] = useState(!!oppgaveVisningsinfo?.harUlesteDokumenter);
  const erReservertAvInnloggetBruker = brukerInformasjon?.NAVident === oppgaveVisningsinfo?.reservertAvIdent;
  const [uføreTagSkjult, settUføreTagSkjult] = useState(false);
  const visUforeTag = !uføreTagSkjult && !!oppgaveVisningsinfo?.uførevedtakinfo;

  const behandlingErAvsluttet = behandling?.status === 'AVSLUTTET';

  const adressebeskyttelser = oppgaveVisningsinfo ? utledAdressebeskyttelse(oppgaveVisningsinfo) : [];

  const hentOppgaveStatus = (): OppgaveStatusType | undefined => {
    if (visning?.visVentekort) {
      return { status: 'PÅ_VENT', label: 'På vent' };
    } else if (sak.søknadErTrukket) {
      return { status: 'TRUKKET', label: 'Trukket' };
    } else if (visning?.resultatKode) {
      return { status: 'AVBRUTT', label: 'Avbrutt' };
    }
  };

  const hentOppgaveTildeling = (): OppgaveStatusType | undefined => {
    if (!oppgaveVisningsinfo?.reservertAvIdent) {
      return { status: 'LEDIG', label: `Ledig` };
    } else if (erReservertAvInnloggetBruker) {
      return {
        status: 'TILDELT_INNLOGGET_BRUKER',
        label: `Tildelt: ${oppgaveVisningsinfo.reservertAvNavn ?? oppgaveVisningsinfo.reservertAvIdent}`,
      };
    } else if (oppgaveVisningsinfo?.reservertAvIdent && !erReservertAvInnloggetBruker) {
      return {
        status: 'TILDELT',
        label: `Tildelt: ${oppgaveVisningsinfo.reservertAvNavn ?? oppgaveVisningsinfo.reservertAvIdent}`,
      };
    }
  };

  const oppgaveStatus = hentOppgaveStatus();
  const oppgaveTildelingStatus = hentOppgaveTildeling();

  return (
    <div>
      <div className={styles.saksinfobanner}>
        <div className={styles.saksinfo}>
          <HStack gap={'space-8'} align="center">
            <Label size="small">
              <Link href={`/saksbehandling/sak/${sak.saksnummer}`} title="Tilbake til saksoversikt">
                {storForbokstavIHvertOrd(personInformasjon.navn)}
              </Link>
            </Label>

            <BodyShort textColor="subtle" size="small">
              ({personInformasjon.fødselsdato ? kalkulerAlder(new Date(personInformasjon.fødselsdato)) : 'Alder ukjent'}
              )
            </BodyShort>

            <CopyButton
              copyText={sak?.ident}
              size="xsmall"
              text={sak?.ident}
              iconPosition="right"
              className={styles.copybutton}
            />

            {personInformasjon.dødsdato && (
              <Tag variant="strong" size="small" data-color="neutral">
                Døde {formaterDatoForFrontend(personInformasjon.dødsdato)}
              </Tag>
            )}

            {behandling && (
              <>
                <ChevronRightIcon className={styles.chevron} />
                <BodyShort size={'small'}>
                  Sak
                  <CopyButton
                    copyText={sak.saksnummer}
                    size={'xsmall'}
                    text={sak.saksnummer}
                    iconPosition="right"
                    className={styles.copybutton}
                  />
                </BodyShort>
                <ChevronRightIcon className={styles.chevron} />

                <BodyShort size={'small'}>{behandling.type}</BodyShort>
                <Behandlingsstatus status={behandling.status} />
              </>
            )}
          </HStack>
        </div>
        {behandling && (
          <HStack>
            {antallTreff > 0 && (
              <div className={styles.oppgavestatus}>
                <GosysOppgaverPopOver oppgaver={oppgaver} antallTreff={antallTreff} saksnummer={sak.saksnummer} />
              </div>
            )}

            {adressebeskyttelser?.map((adressebeskyttelse) => (
              <div key={adressebeskyttelse} className={styles.oppgavestatus}>
                <AdressebeskyttelseStatus adressebeskyttelsesGrad={adressebeskyttelse} />
              </div>
            ))}
            {oppgaveVisningsinfo?.tilhørerUtlandEnhet && (
              <div className={styles.oppgavestatus}>
                <Tag variant="strong" size="small" data-color="info">
                  Utland
                </Tag>
              </div>
            )}
            {visHarUlesteDokumenter && (
              <div className={styles.oppgavestatus}>
                <SvarFraBehandler
                  behandlingReferanse={behandling.referanse}
                  oppdaterVisHarUlesteDokumenter={settVisHarUlesteDokumenter}
                />
              </div>
            )}
            {behandlingEgenskaper?.harArenaHistorikk && !behandlingEgenskaper?.erMigrertFraArena && (
              <div className={styles.oppgavestatus}>
                <ArenaStatus />
              </div>
            )}
            {behandlingEgenskaper?.erMigrertFraArena && (
              <div className={styles.oppgavestatus}>
                <MigrertFraArenaStatus />
              </div>
            )}
            {behandlingEgenskaper?.erKantIKantMedArena && (
              <div className={styles.oppgavestatus}>
                <KantIKantMedArenaStatus />
              </div>
            )}
            {oppgaveTildelingStatus && (
              <div className={styles.oppgavestatus}>
                <OppgaveStatus oppgaveStatus={oppgaveTildelingStatus} />
              </div>
            )}
            {oppgaveVisningsinfo?.utløptVenteInfo && (
              <div className={styles.oppgavestatus}>
                <UtløptVentefristBoks
                  frist={oppgaveVisningsinfo.utløptVenteInfo.påVentTil}
                  årsak={oppgaveVisningsinfo.utløptVenteInfo.påVentÅrsak}
                  begrunnelse={oppgaveVisningsinfo.utløptVenteInfo.venteBegrunnelse}
                />
              </div>
            )}
            {oppgaveStatus && (
              <div className={styles.oppgavestatus}>
                <OppgaveStatus oppgaveStatus={oppgaveStatus} />
              </div>
            )}
            {oppgaveVisningsinfo?.returInformasjon?.status && (
              <div className={styles.oppgavestatus}>
                <ReturStatus returStatus={oppgaveVisningsinfo.returInformasjon.status} />
              </div>
            )}
            {oppgaveVisningsinfo?.markeringer?.map((markering) => (
              <div className={styles.oppgavestatus} key={markering.markeringType}>
                <MarkeringInfoboks markering={markering} referanse={behandling.referanse} showLabel={true} />
              </div>
            ))}
            {visUforeTag && oppgaveVisningsinfo?.uførevedtakinfo && (
              <div className={styles.oppgavestatus}>
                <UførevedtakInfoBoks
                  oppdaterVisUforeTag={() => settUføreTagSkjult(true)}
                  behandlingsReferanse={behandling.referanse}
                  virkningsdato={oppgaveVisningsinfo.uførevedtakinfo.virkningsdato}
                  resultat={oppgaveVisningsinfo.uførevedtakinfo.resultat}
                />
              </div>
            )}
            {oppgaveVisningsinfo?.forespørselSendtTilBehandler && (
              <div className={styles.oppgavestatus}>
                <ForespørselSendtInfoboks />
              </div>
            )}
            {!behandlingErAvsluttet && (
              <SaksmenyDropdown
                flyt={flyt}
                visning={visning}
                behandling={behandling}
                reservertAvIdent={oppgaveVisningsinfo?.reservertAvIdent}
                brukerInformasjon={brukerInformasjon}
                behandlingEgenskaper={behandlingEgenskaper}
              />
            )}
          </HStack>
        )}
      </div>
      <FlerePersonerVarsel personReferanse={personInformasjon.personReferanse} />
    </div>
  );
};

function utledAdressebeskyttelse(visningInfo?: OppgaveVisningsinformasjon): Adressebeskyttelsesgrad[] {
  let adressebeskyttelser: Adressebeskyttelsesgrad[] = [];
  if (visningInfo?.skjermingInfo.harStrengtFortroligAdresse) {
    adressebeskyttelser.push(Adressebeskyttelsesgrad.STRENGT_FORTROLIG);
  } else if (visningInfo?.skjermingInfo.harFortroligAdresse) {
    adressebeskyttelser.push(Adressebeskyttelsesgrad.FORTROLIG);
  }

  if (visningInfo?.skjermingInfo.erSkjermet) {
    adressebeskyttelser.push(Adressebeskyttelsesgrad.EGEN_ANSATT);
  }
  return adressebeskyttelser;
}
