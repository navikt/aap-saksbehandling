import { MeldingerResponse } from 'lib/types/behandlerdialog';

interface MockResponseMeldinger {
  type: 'SUCCESS' | 'ERROR';
  status: number;
  data: MeldingerResponse;
}

const mockMeldinger: MeldingerResponse = {
  avbruttePåminnelser: [
    {
      avbruttAv: 'Kari Normann',
      avbruttTidspunkt: new Date('2026-09-30').toDateString(),
      behandlingsReferanse: '123456789',
      bestillingId: '123',
      navnBehandler: 'Dr. Sonja Paracet',
      tidspunktOpprinneligForespørsel: new Date('2026-09-30').toDateString(),
    },
  ],
  meldinger: [
    {
      melding: {
        innkommendeUtgående: 'UTGÅENDE',
        meldingFraNavn: 'Nav, Kari Normann',
        opprettetTidspunkt: new Date('2026-08-10').toDateString(),
        dokumentasjonsType: 'MELDING_FRA_NAV',
        tekst: 'Hei, kan dere sende over legeerklæring for pasienten?',
        meldingStatus: 'SENDT',
        journalpostId: '454048894',
        kanSendeManuellPåminnelse: true,
      },
      dokumentIdListe: [],
    },
    {
      melding: {
        innkommendeUtgående: 'INNKOMMENDE',
        meldingFraNavn: 'Dr. Sonja Paracet',
        opprettetTidspunkt: new Date('2026-08-21').toDateString(),
        dokumentasjonsType: 'L40',
        tekst: '',
        meldingStatus: null,
        journalpostId: '454156422',
        kanSendeManuellPåminnelse: false,
      },
      dokumentIdListe: [
        {
          dokumentInfoId: '99999',
          tittel: 'Mitt dokument',
        },
      ],
    },
  ],
  kommendeMeldinger: [
    {
      behandlerNavn: 'Dr. Sonja Paracet',
      bestillingId: '123',
      påminnelseDato: new Date('2026-09-30').toDateString(),
      påminnelseErAvbrutt: false,
    },
  ],
};

export const mockResponseMeldinger: MockResponseMeldinger = {
  type: 'SUCCESS',
  status: 200,
  data: mockMeldinger,
};
