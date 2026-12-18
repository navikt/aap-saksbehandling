'use client';

import { CheckmarkIcon, ChevronDownIcon, ExclamationmarkTriangleIcon } from '@navikt/aksel-icons';
import { ActionMenu, Button, Detail } from '@navikt/ds-react';
import { useFeatureFlag } from 'context/UnleashContext';
import { useInnloggetBruker } from 'hooks/BrukerHook';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { BrukerInformasjon } from 'lib/services/azure/azureUserService';
import { MarkeringType } from 'lib/types/oppgaveTypes';
import { BehandlingEgenskaper, DetaljertBehandling, FlytGruppe, FlytVisning } from 'lib/types/types';
import { brukerErBeslutter, brukerKanSaksbehandle } from 'lib/utils/innloggetBruker';
import { useState } from 'react';

import { AvbrytAktivitetspliktbehandlingModal } from 'components/saksinfobanner/avbrytaktivitetspliktbehandlingmodal/AvbrytAktivitetspliktbehandlingModal';
import { AvbrytRevurderingModal } from 'components/saksinfobanner/avbrytrevurderingmodal/AvbrytRevurderingModal';
import { Avslag11_27Dialog } from 'components/saksinfobanner/avslag11_27dialog/Avslag11_27Dialog';
import { TrekkSøknadModal } from 'components/saksinfobanner/trekksøknadmodal/TrekkSøknadModal';
import { SettBehandlingPåVentModal } from 'components/settbehandlingpåventmodal/SettBehandlingPåVentModal';
import { SettMarkeringForBehandlingModal } from 'components/settmarkeringforbehandlingmodal/SettMarkeringForBehandlingModal';

import styles from './SaksinfoBanner.module.css';
import { VurderRettighetsperiodeModal } from './rettighetsperiodemodal/VurderRettighetsperiodeModal';
import { TrekkKlageModal } from './trekkklagemodal/TrekkKlageModal';
import { KorrigerSKnadsdatoDialog } from 'components/saksinfobanner/korrigersoknadsdatodialog/KorrigerSøknadsdatoDialog';

export const SaksmenyDropdown = ({
  flyt,
  visning,
  brukerInformasjon,
  behandling,
  reservertAvIdent,
  behandlingEgenskaper,
}: {
  flyt?: FlytGruppe[];
  visning?: FlytVisning;
  brukerInformasjon?: BrukerInformasjon;
  behandling: DetaljertBehandling;
  reservertAvIdent?: string | null;
  behandlingEgenskaper?: BehandlingEgenskaper;
}) => {
  const { saksnummer } = useParamsMedType();
  const innloggetBruker = useInnloggetBruker();
  const innloggetBrukerKanSaksbehandle = brukerKanSaksbehandle(innloggetBruker);
  const innloggetBrukerErBeslutter = brukerErBeslutter(innloggetBruker);

  const [settBehandlingPåVentmodalIsOpen, setSettBehandlingPåVentmodalIsOpen] = useState(false);
  const [visTrekkSøknadModal, settVisTrekkSøknadModal] = useState(false);
  const [visTrekkKlageModal, settVisTrekkKlageModal] = useState(false);
  const [visAvbrytRevurderingModal, settVisAvbrytRevurderingModal] = useState(false);
  const [visAvbrytAktivitetspliktbehandlingModal, settVisAvbrytAktivitetspliktbehandlingModal] = useState(false);
  const [visVurderRettighetsperiodeModal, settVisVurderRettighetsperiodeModal] = useState(false);
  const [aktivMarkeringType, settAktivMarkeringType] = useState<MarkeringType | null>(null);
  const [visKorrigerSøknadsdato, setKorrigerSøknadsdato] = useState(false);

  const søknadStegGruppe = flyt && flyt.find((f) => f.stegGruppe === 'SØKNAD');
  const avbrytRevurderingSteg = flyt && flyt.find((f) => f.stegGruppe === 'AVBRYT_REVURDERING');
  const avbrytAktivitetspliktbehandlingSteg =
    flyt && flyt.find((f) => f.stegGruppe === 'AVBRYT_AKTIVITETSPLIKTBEHANDLING');
  const behandlerEnSøknadSomSkalTrekkes = søknadStegGruppe && søknadStegGruppe.skalVises;
  const behandlerRevurderingSomSkalAvbrytes = avbrytRevurderingSteg && avbrytRevurderingSteg.skalVises;
  const behandlerAktivitetspliktbehandlingSomSkalAvbrytes =
    avbrytAktivitetspliktbehandlingSteg && avbrytAktivitetspliktbehandlingSteg.skalVises;
  const avslag1127Steg = flyt && flyt.find((f) => f.stegGruppe === 'AVSLAG_11_27');
  const harAlleredeValgtAvslag1127 = avslag1127Steg && avslag1127Steg.skalVises;

  const trekkKlageSteg = flyt && flyt.find((f) => f.stegGruppe === 'TREKK_KLAGE');
  const harAlleredeValgtTrekkKlage = trekkKlageSteg && trekkKlageSteg.skalVises;

  const typeBehandling = visning?.typeBehandling;
  const behandlingErFørstegangsbehandling = typeBehandling && typeBehandling === 'Førstegangsbehandling';
  const behandlingErRevurdering = typeBehandling && typeBehandling === 'Revurdering';
  const behandlingErAktivitetspliktbehandling =
    typeBehandling && (typeBehandling === 'Aktivitetsplikt' || typeBehandling === 'Aktivitetsplikt11_9');
  const behandlingErIkkeAvsluttet = behandling.status !== 'AVSLUTTET';
  const behandlingErIkkeIverksatt = behandling.status !== 'IVERKSETTES';
  const [visAvslag1127Modal, settVisAvslag1127Modal] = useState(false);

  const visValgForÅTrekkeSøknad =
    !behandlerEnSøknadSomSkalTrekkes &&
    innloggetBrukerKanSaksbehandle &&
    behandlingErFørstegangsbehandling &&
    behandlingErIkkeAvsluttet;

  const visValgForÅAvbryteRevurdering =
    behandlingErIkkeIverksatt &&
    innloggetBrukerErBeslutter &&
    !behandlerRevurderingSomSkalAvbrytes &&
    innloggetBrukerKanSaksbehandle &&
    behandlingErRevurdering &&
    behandlingErIkkeAvsluttet;

  const visValgForÅAvbryteAktivitetspliktbehandling =
    behandlingErIkkeIverksatt &&
    innloggetBrukerKanSaksbehandle &&
    behandlingErAktivitetspliktbehandling &&
    behandlingErIkkeAvsluttet &&
    !behandlerAktivitetspliktbehandlingSomSkalAvbrytes;

  const visValgForÅTrekkeKlage =
    innloggetBrukerKanSaksbehandle &&
    !harAlleredeValgtTrekkKlage &&
    behandlingErIkkeAvsluttet &&
    behandling?.type === 'Klage';

  const erKantIKantEllerMigrertFraArena =
    !!behandlingEgenskaper?.erKantIKantMedArena || !!behandlingEgenskaper?.erMigrertFraArena;

  const visValgForÅOverstyreStarttidspunkt =
    !erKantIKantEllerMigrertFraArena &&
    innloggetBrukerKanSaksbehandle &&
    (behandlingErRevurdering || behandlingErFørstegangsbehandling) &&
    behandlingErIkkeAvsluttet &&
    behandlingErIkkeIverksatt;

  const visValgForÅSetteMarkering = innloggetBrukerKanSaksbehandle && behandlingErIkkeAvsluttet;

  const kravManuellVurderingEnablet = useFeatureFlag('KravManuellVurdering');

  const visKlarTilBehandlingMarkering = useFeatureFlag('KlarTilBehandlingMarkering');

  const visValgForAvslag1127 =
    kravManuellVurderingEnablet &&
    behandlingErIkkeIverksatt &&
    innloggetBrukerKanSaksbehandle &&
    behandlingErIkkeAvsluttet &&
    (behandlingErRevurdering || behandlingErFørstegangsbehandling) &&
    !harAlleredeValgtAvslag1127;

  const kanKorrigereSøknadsdato = kravManuellVurderingEnablet && !erKantIKantEllerMigrertFraArena;

  return (
    <div className={styles.saksmeny}>
      <ActionMenu>
        <ActionMenu.Trigger>
          <Button
            size={'small'}
            variant={'secondary'}
            icon={<ChevronDownIcon title="chevron-saksmeny" fontSize="1.5rem" aria-hidden />}
            iconPosition={'right'}
          >
            Saksmeny
          </Button>
        </ActionMenu.Trigger>

        <ActionMenu.Content className={styles.saksmenyDropdown}>
          {behandlingErIkkeAvsluttet && (
            <ActionMenu.Item onClick={() => setSettBehandlingPåVentmodalIsOpen(true)}>
              Sett behandling på vent
            </ActionMenu.Item>
          )}
          {visValgForÅTrekkeSøknad && (
            <ActionMenu.Item onClick={() => settVisTrekkSøknadModal(true)}>Trekk søknad</ActionMenu.Item>
          )}
          {visValgForÅAvbryteRevurdering && (
            <ActionMenu.Item onClick={() => settVisAvbrytRevurderingModal(true)}>Avbryt behandling</ActionMenu.Item>
          )}
          {visValgForÅAvbryteAktivitetspliktbehandling && (
            <ActionMenu.Item onClick={() => settVisAvbrytAktivitetspliktbehandlingModal(true)}>
              Avbryt behandling
            </ActionMenu.Item>
          )}
          {visValgForÅTrekkeKlage && (
            <ActionMenu.Item onClick={() => settVisTrekkKlageModal(true)}>Trekk klage</ActionMenu.Item>
          )}
          {visValgForÅOverstyreStarttidspunkt && (
            <ActionMenu.Item onClick={() => settVisVurderRettighetsperiodeModal(true)}>
              Vurder § 22-13 syvende ledd
            </ActionMenu.Item>
          )}
          {visValgForÅSetteMarkering &&
            (visKlarTilBehandlingMarkering ? (
              <ActionMenu.Sub>
                <ActionMenu.SubTrigger>Marker behandlingen</ActionMenu.SubTrigger>
                <ActionMenu.SubContent>
                  <Detail className={styles.markeringDetail}> Marker behandlingen med</Detail>
                  {markeringer.map(({ type, tekst, ikon }) => (
                    <ActionMenu.Item key={type} onClick={() => settAktivMarkeringType(type)} icon={ikon}>
                      {tekst}
                    </ActionMenu.Item>
                  ))}
                </ActionMenu.SubContent>
              </ActionMenu.Sub>
            ) : (
              <ActionMenu.Item onClick={() => settAktivMarkeringType('HASTER')}>Marker som haster</ActionMenu.Item>
            ))}
          {visValgForAvslag1127 && (
            <ActionMenu.Item onClick={() => settVisAvslag1127Modal(true)}>Vurder avslag § 11-27</ActionMenu.Item>
          )}
          {kanKorrigereSøknadsdato && (
            <ActionMenu.Item onClick={() => setKorrigerSøknadsdato(true)}>
              Korriger søknadsdato (§ 22-13 femte ledd)
            </ActionMenu.Item>
          )}
        </ActionMenu.Content>
      </ActionMenu>

      <SettBehandlingPåVentModal
        reservert={!!reservertAvIdent}
        isOpen={settBehandlingPåVentmodalIsOpen}
        onClose={() => setSettBehandlingPåVentmodalIsOpen(false)}
      />
      <TrekkSøknadModal
        isOpen={visTrekkSøknadModal}
        onClose={() => settVisTrekkSøknadModal(false)}
        saksnummer={saksnummer}
        behandlingReferanse={behandling?.referanse}
        navIdent={brukerInformasjon?.NAVident ? brukerInformasjon.NAVident : null}
      />
      <TrekkKlageModal
        isOpen={visTrekkKlageModal}
        onClose={() => settVisTrekkKlageModal(false)}
        saksnummer={saksnummer}
        behandlingReferanse={behandling?.referanse}
      />
      <AvbrytRevurderingModal
        isOpen={visAvbrytRevurderingModal}
        onClose={() => settVisAvbrytRevurderingModal(false)}
        saksnummer={saksnummer}
        behandlingReferanse={behandling.referanse}
        navIdent={brukerInformasjon?.NAVident ? brukerInformasjon.NAVident : null}
      />
      <AvbrytAktivitetspliktbehandlingModal
        isOpen={visAvbrytAktivitetspliktbehandlingModal}
        onClose={() => settVisAvbrytAktivitetspliktbehandlingModal(false)}
        saksnummer={saksnummer}
        behandlingReferanse={behandling.referanse}
        navIdent={brukerInformasjon?.NAVident ? brukerInformasjon.NAVident : null}
      />
      <VurderRettighetsperiodeModal
        isOpen={visVurderRettighetsperiodeModal}
        behandlingReferanse={behandling?.referanse}
        onClose={() => settVisVurderRettighetsperiodeModal(false)}
        saksnummer={saksnummer}
        behandling={behandling}
      />

      <KorrigerSKnadsdatoDialog
        isOpen={visKorrigerSøknadsdato}
        onClose={() => setKorrigerSøknadsdato(false)}
        saksnummer={saksnummer}
      />

      {aktivMarkeringType && (
        <SettMarkeringForBehandlingModal
          referanse={behandling?.referanse}
          type={aktivMarkeringType}
          isOpen={true}
          onClose={() => settAktivMarkeringType(null)}
        />
      )}
      {visAvslag1127Modal && (
        <Avslag11_27Dialog
          isOpen={visAvslag1127Modal}
          onClose={() => settVisAvslag1127Modal(false)}
          saksnummer={saksnummer}
          behandlingReferanse={behandling?.referanse}
        />
      )}
    </div>
  );
};

const markeringer = [
  {
    type: 'HASTER',
    tekst: 'Haster',
    ikon: <ExclamationmarkTriangleIcon />,
  },
  {
    type: 'KLAR_TIL_BEHANDLING',
    tekst: 'Klar til behandling',
    ikon: <CheckmarkIcon />,
  },
] satisfies {
  type: MarkeringType;
  tekst: string;
  ikon: React.ReactNode;
}[];
