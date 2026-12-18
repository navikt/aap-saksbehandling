import { render, screen } from '@testing-library/react';
import { InnloggetBrukerContextProvider } from 'context/InnloggetBrukerContext';
import { OppgaveVisningsinformasjon } from 'lib/types/oppgaveTypes';
import { ReactElement } from 'react';
import { beforeEach, describe, expect, it, test } from 'vitest';

import { DokumentInfoBanner } from 'components/postmottak/dokumentinfobanner/DokumentInfoBanner';

function renderMedInnloggetBruker(ui: ReactElement) {
  return render(
    <InnloggetBrukerContextProvider bruker={{ NAVident: 'Z000000', navn: 'Test Testesen', roller: [] }}>
      {ui}
    </InnloggetBrukerContextProvider>
  );
}

const journalpostInfo = {
  journalpostId: 345,
  registrertDato: '2025-04-03',
  avsender: { navn: 'Lun Veterinær', ident: '12345678910' },
  søker: { navn: 'God Påske', ident: '01987654321' },
  dokumenter: [],
};

const oppgaveVisningsinfo: OppgaveVisningsinformasjon = {
  tilhørerUtlandEnhet: false,
  saksnummer: '12345',
  harUlesteDokumenter: false,
  id: 1,
  markeringer: [],
  skjermingInfo: { erSkjermet: false, harFortroligAdresse: false, harStrengtFortroligAdresse: false },
  versjon: 0,
};

describe('Dokumentinfobanner', () => {
  beforeEach(() => {
    renderMedInnloggetBruker(
      <DokumentInfoBanner
        behandlingsreferanse={'uuid'}
        behandlingsVersjon={1}
        typeBehandling="DokumentHåndtering"
        journalpostInfo={journalpostInfo}
        påVent={false}
        erAvsluttet={false}
        oppgaveVisningsinfo={oppgaveVisningsinfo}
      />
    );
  });

  it('skal vise navn på søker ', () => {
    const navn = screen.getByRole('link', { name: 'God Påske' });
    expect(navn).toBeVisible();
    expect(navn).toHaveAttribute('href', '/saksbehandling/sak/12345');
  });

  it('skal vise identen til søker', () => {
    const ident = screen.getByText('01987654321');
    expect(ident).toBeVisible();
  });

  it('skal vise navnet på avsender', () => {
    const avsender = screen.getByText('God Påske');
    expect(avsender).toBeVisible();
  });

  it('skal vise journal post id', () => {
    const journalPostId = screen.getByText('Journalføring 345');
    expect(journalPostId).toBeVisible();
  });

  it('skal vise registreringsdato', () => {
    const journalPostId = screen.getByText('Registrert: 03.04.2025');
    expect(journalPostId).toBeVisible();
  });
  it('skal ikke vise en tag dersom behandlingen ikke er på vent', () => {
    const påVentTag = screen.queryByText('På vent');
    expect(påVentTag).not.toBeInTheDocument();
  });

  it('skal vise en meny', () => {
    const saksmeny = screen.getByRole('button', {
      name: 'Saksmeny',
    });
    expect(saksmeny).toBeVisible();
  });
});

test('skal vise en tag dersom behandlingen er på vent', () => {
  renderMedInnloggetBruker(
    <DokumentInfoBanner
      behandlingsreferanse={'uuid'}
      behandlingsVersjon={1}
      typeBehandling="DokumentHåndtering"
      journalpostInfo={journalpostInfo}
      påVent={true}
      erAvsluttet={false}
      oppgaveVisningsinfo={oppgaveVisningsinfo}
    />
  );

  const påVentTag = screen.getByText('På vent');
  expect(påVentTag).toBeVisible();
});

test('skal vise en tag dersom behandlingen har utløpt ventefrist', () => {
  renderMedInnloggetBruker(
    <DokumentInfoBanner
      behandlingsreferanse={'uuid'}
      behandlingsVersjon={1}
      typeBehandling="DokumentHåndtering"
      journalpostInfo={journalpostInfo}
      påVent={false}
      erAvsluttet={false}
      oppgaveVisningsinfo={{
        ...oppgaveVisningsinfo,
        utløptVenteInfo: { påVentTil: '2026-01-01', påVentÅrsak: 'VENTER_PÅ_OPPLYSNINGER' },
      }}
    />
  );

  const ventefristUtløptTag = screen.getByText('Frist utløpt 01.01.2026');
  expect(ventefristUtløptTag).toBeVisible();
});

test('skal vise en tag dersom oppgaven er reservert', () => {
  renderMedInnloggetBruker(
    <DokumentInfoBanner
      behandlingsreferanse={'uuid'}
      behandlingsVersjon={1}
      typeBehandling="DokumentHåndtering"
      journalpostInfo={journalpostInfo}
      påVent={false}
      erAvsluttet={false}
      oppgaveVisningsinfo={{ ...oppgaveVisningsinfo, reservertAvIdent: 'z123' }}
    />
  );

  const reservertTag = screen.getByText('Tildelt: z123');
  expect(reservertTag).toBeVisible();

  const ledigTag = screen.queryByText('Ledig');
  expect(ledigTag).not.toBeInTheDocument();
});

test('skal vise tag dersom oppgaven er ledig', () => {
  renderMedInnloggetBruker(
    <DokumentInfoBanner
      behandlingsreferanse={'uuid'}
      behandlingsVersjon={1}
      typeBehandling="DokumentHåndtering"
      journalpostInfo={journalpostInfo}
      påVent={false}
      erAvsluttet={false}
      oppgaveVisningsinfo={oppgaveVisningsinfo}
    />
  );

  const ledigTag = screen.getByText('Ledig');
  expect(ledigTag).toBeVisible();

  const tildeltTag = screen.queryByText('Tildelt');
  expect(tildeltTag).not.toBeInTheDocument();
});

test('skjuler oppgavestatus og saksmeny når Under18-behandlingen avsluttes', () => {
  const banner = (erAvsluttet: boolean) => (
    <InnloggetBrukerContextProvider bruker={{ NAVident: 'Z000000', navn: 'Test Testesen', roller: [] }}>
      <DokumentInfoBanner
        behandlingsreferanse="uuid"
        behandlingsVersjon={1}
        typeBehandling="Under18"
        journalpostInfo={journalpostInfo}
        påVent={!erAvsluttet}
        erAvsluttet={erAvsluttet}
        oppgaveVisningsinfo={oppgaveVisningsinfo}
      />
    </InnloggetBrukerContextProvider>
  );
  const { rerender } = render(banner(false));
  expect(screen.getByText('Ledig')).toBeVisible();
  expect(screen.getByText('På vent')).toBeVisible();

  rerender(banner(true));

  expect(screen.queryByText('Ledig')).not.toBeInTheDocument();
  expect(screen.queryByText('På vent')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Saksmeny' })).not.toBeInTheDocument();
  expect(screen.getByText('Samtykke for barn under 18 år')).toBeVisible();
});

test('skal vise søker som tekst når saksnummer mangler', () => {
  renderMedInnloggetBruker(
    <DokumentInfoBanner
      behandlingsreferanse={'uuid'}
      behandlingsVersjon={1}
      typeBehandling="DokumentHåndtering"
      journalpostInfo={journalpostInfo}
      påVent={false}
      erAvsluttet={false}
      oppgaveVisningsinfo={{ ...oppgaveVisningsinfo, saksnummer: undefined }}
    />
  );

  const navn = screen.getByText('God Påske');
  expect(navn).toBeVisible();
  expect(screen.queryByRole('link', { name: 'God Påske' })).not.toBeInTheDocument();
});

test.each([
  { typeBehandling: 'Under18', tittel: 'Samtykke for barn under 18 år' },
  { typeBehandling: 'DokumentHåndtering', tittel: 'Dokumenthåndtering' },
  { typeBehandling: 'Journalføring', tittel: 'Dokumenthåndtering' },
  { typeBehandling: 'Fordeling', tittel: 'Dokumenthåndtering' },
] as const)('viser «$tittel» i banneret for $typeBehandling', ({ typeBehandling, tittel }) => {
  renderMedInnloggetBruker(
    <DokumentInfoBanner
      behandlingsreferanse="uuid"
      behandlingsVersjon={1}
      typeBehandling={typeBehandling}
      journalpostInfo={journalpostInfo}
      påVent={false}
      erAvsluttet={false}
    />
  );

  expect(screen.getByText(tittel)).toBeVisible();
  expect(
    screen.queryByText(typeBehandling === 'Under18' ? 'Dokumenthåndtering' : 'Samtykke for barn under 18 år')
  ).not.toBeInTheDocument();

  if (typeBehandling === 'Under18') {
    expect(screen.queryByText('Journalføring 345')).not.toBeInTheDocument();
    expect(screen.queryByText('Registrert: 03.04.2025')).not.toBeInTheDocument();
  } else {
    expect(screen.getByText('Journalføring 345')).toBeVisible();
    expect(screen.getByText('Registrert: 03.04.2025')).toBeVisible();
  }
});
