import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeatureFlagProvider } from 'context/UnleashContext';
import { mockedFlags } from 'lib/services/unleash/unleashToggles';
import { customRenderWithTildelOppgaveContext } from 'lib/test/CustomRender';
import { OppgaveMedKontekst } from 'lib/types/oppgaveTypes';
import { describe, expect, it, vi } from 'vitest';

import { AlleOppgaverTabell } from 'components/oppgaveliste/alleoppgaver/alleoppgavertabell/AlleOppgaverTabell';

const baseOppgave: OppgaveMedKontekst = {
  årsakTilOpprettelse: undefined,
  avklaringsbehovKode: '',
  behandlingOpprettet: '2026-01-04',
  behandlingskontekst: {
    behandlingsreferanse: '',
    behandlingstype: 'FØRSTEGANGSBEHANDLING',
    saksnummer: '12345',
  },
  oppgaveMetadata: {
    id: 0,
    opprettetTidspunkt: '2026-01-04',
    status: 'OPPRETTET',
    versjon: 0,
  },
  personOgEnhet: {
    enhet: '',
    personIdent: '',
  },
  vurderingsbehov: [],
  oppgavelisteTags: {
    harBeslutterbegrensning: false,
    markeringer: [],
    skjermingInfo: {
      erSkjermet: false,
      harFortroligAdresse: false,
      harStrengtFortroligAdresse: false,
    },
  },
  reservertAv: 'z123',
  reservertAvNavn: 'Test Testesen',
};

const oppgaver: OppgaveMedKontekst[] = [
  baseOppgave,
  {
    ...baseOppgave,
    behandlingskontekst: {
      ...baseOppgave.behandlingskontekst,
      behandlingsreferanse: 'sdfgaf',
    },
    reservertAv: 'ident2',
    reservertAvNavn: undefined,
  },
];

describe('AlleOppgaverTabell', () => {
  it('skal vise saksbehandlers navn når det finnes', async () => {
    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[oppgaver[0]]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={() => {}}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={false}
      />,
      false
    );
    const saksbehandlernavn = screen.getByText('Test Testesen');
    expect(saksbehandlernavn).toBeVisible();

    const ident = screen.queryByText('ident');
    expect(ident).not.toBeInTheDocument();
  });

  it('skal vise saksbehandlers ident når navn ikke finnes', async () => {
    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[oppgaver[1]]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={() => {}}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={false}
      />,
      false
    );
    const saksbehandlerIdent = screen.getByText('ident2');
    expect(saksbehandlerIdent).toBeVisible();

    const saksbehandlernavn = screen.queryByText('Test Testesen');
    expect(saksbehandlernavn).not.toBeInTheDocument();
  });

  it('skal vise PÅ_VENT-indikator for tilbakekrevingsbehandling som er på vent', async () => {
    const tilbakekrevingPåVent: OppgaveMedKontekst = {
      ...baseOppgave,
      behandlingskontekst: {
        ...baseOppgave.behandlingskontekst,
        behandlingsreferanse: 'tilbakekreving-behandling',
        behandlingstype: 'TILBAKEKREVING',
      },
      oppgavelisteTags: {
        ...baseOppgave.oppgavelisteTags,
        påVentInfo: {
          påVentTil: '2025-12-31',
          påVentÅrsak: 'AVVENTER_BRUKERUTTALELSE',
        },
      },
    };

    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[tilbakekrevingPåVent]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={() => {}}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={false}
      />,
      false
    );

    const påVentKnapp = screen.getByTitle('Oppgave på vent').closest('button');
    expect(påVentKnapp).toBeInTheDocument();
  });

  it('skal vise Arena-saksnummer som tekst uten lenke for unntaksvurdering § 11-12', () => {
    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[
          {
            ...baseOppgave,
            behandlingskontekst: {
              ...baseOppgave.behandlingskontekst,
              behandlingstype: 'ARENA_UNNTAK_11_12',
              saksnummer: '2024-12345',
            },
          },
        ]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={() => {}}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={false}
      />,
      false
    );

    expect(screen.getByText('2024-12345')).toBeVisible();
    expect(screen.queryByRole('link', { name: '2024-12345' })).not.toBeInTheDocument();
  });

  it('skal vise saksnummer som lenke til saksoversikten for saker i Kelvin', () => {
    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[baseOppgave]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={() => {}}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={false}
      />,
      false
    );

    expect(screen.getByRole('link', { name: '12345' })).toHaveAttribute('href', '/saksbehandling/sak/12345');
  });

  it('skal vise maksdato fra sykepenger i kolonnen Maksdato SP i andre køer', () => {
    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[
          {
            ...baseOppgave,
            gjenståendeSykedager: { grunnlag: 'VEDTAK_I_NY_LØSNING', maksdato: '2026-03-04' },
            nySakEtterOpphørArena: { erKantIKant: true, maksdato: '2026-01-02' },
          },
        ]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={() => {}}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={false}
      />,
      false
    );

    expect(screen.getByRole('button', { name: 'Maksdato SP' })).toBeVisible();
    expect(screen.queryByRole('columnheader', { name: 'Kravdato' })).not.toBeInTheDocument();
    expect(screen.getByText('04.03.2026')).toBeVisible();
    expect(screen.queryByText('02.01.2026')).not.toBeInTheDocument();
  });

  it('skal vise maksdato fra Arena i kolonnen Maksdato i ny sak etter opphør-kø', () => {
    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[
          {
            ...baseOppgave,
            gjenståendeSykedager: { grunnlag: 'VEDTAK_I_NY_LØSNING', maksdato: '2026-03-04' },
            nySakEtterOpphørArena: { erKantIKant: true, maksdato: '2026-01-02', kravFradato: '2026-01-05' },
          },
          { ...baseOppgave, nySakEtterOpphørArena: undefined },
        ]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={() => {}}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={true}
      />,
      false
    );

    expect(screen.getByRole('button', { name: 'Maksdato' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Maksdato SP' })).not.toBeInTheDocument();
    expect(screen.getByText('02.01.2026')).toBeVisible();
    expect(screen.getByRole('columnheader', { name: 'Kravdato' })).toBeVisible();
    expect(screen.getByText('05.01.2026')).toBeVisible();
    expect(screen.queryByText('04.03.2026')).not.toBeInTheDocument();
  });

  it('skal sortere på MAKSDATO_ARENA i ny sak etter opphør-kø', async () => {
    const setSortBy = vi.fn();
    customRenderWithTildelOppgaveContext(
      <AlleOppgaverTabell
        oppgaver={[baseOppgave]}
        revalidateFunction={vi.fn()}
        setValgteRader={vi.fn()}
        valgteRader={[]}
        setSortBy={setSortBy}
        sort={undefined}
        aktivKø={undefined}
        visBeløpKolonne={false}
        erNySakEtterOpphørKø={true}
      />,
      false
    );

    await userEvent.click(screen.getByRole('button', { name: 'Maksdato' }));
    expect(setSortBy).toHaveBeenCalledWith('MAKSDATO_ARENA');
  });

  describe('når MaksdatoSykepenger er skrudd av', () => {
    const renderUtenMaksdatoFlagg = (erNySakEtterOpphørKø: boolean) =>
      customRenderWithTildelOppgaveContext(
        <FeatureFlagProvider flags={{ ...mockedFlags, MaksdatoSykepenger: false }}>
          <AlleOppgaverTabell
            oppgaver={[
              {
                ...baseOppgave,
                gjenståendeSykedager: { grunnlag: 'VEDTAK_I_NY_LØSNING', maksdato: '2026-03-04' },
                nySakEtterOpphørArena: { erKantIKant: true, maksdato: '2026-01-02', kravFradato: '2026-01-05' },
              },
            ]}
            revalidateFunction={vi.fn()}
            setValgteRader={vi.fn()}
            valgteRader={[]}
            setSortBy={() => {}}
            sort={undefined}
            aktivKø={undefined}
            visBeløpKolonne={false}
            erNySakEtterOpphørKø={erNySakEtterOpphørKø}
          />
        </FeatureFlagProvider>,
        false
      );

    it('skal fortsatt vise Maksdato fra Arena i ny sak etter opphør-kø', () => {
      renderUtenMaksdatoFlagg(true);

      expect(screen.getByRole('button', { name: 'Maksdato' })).toBeVisible();
      expect(screen.getByText('02.01.2026')).toBeVisible();
    });

    it('skal skjule Maksdato SP i andre køer', () => {
      renderUtenMaksdatoFlagg(false);

      expect(screen.queryByRole('button', { name: 'Maksdato SP' })).not.toBeInTheDocument();
      expect(screen.queryByText('04.03.2026')).not.toBeInTheDocument();
    });
  });
});
