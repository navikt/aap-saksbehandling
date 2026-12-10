import { components } from 'lib/types/schema';

export type MeldingMedDokumenterDto =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.MeldingMedDokumenterDto'];
export type MeldingerResponse =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.MeldingerResponse'];
export type AvbruttPåminnelseDto =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.AvbruttPåminnelseDto'];
export type KommendeMeldingDto =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.KommendeMeldingDto'];
export type MeldingDto = components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.MeldingDto'];
export type DokumentInfoDto =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.DokumentInfoDto'];
export type FastlegeResponse =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.FastlegeResponse'];
export type UbesvarteForespørslerLegeerklæringResponse =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.behandlerdialog.UbesvarteForespørslerLegeerklæringResponse'];

export type MeldingMedType =
  | {
      dialogbobleType: 'MELDING';
      melding: MeldingMedDokumenterDto['melding'];
      dokumentIdListe: MeldingMedDokumenterDto['dokumentIdListe'];
    }
  | {
      dialogbobleType: 'AVBRUTT_PÅMINNELSE';
      melding: AvbruttPåminnelseDto;
    };
