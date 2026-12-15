import { render, screen } from '@testing-library/react';
import { BehandlingFlytOgTilstand, FlytGruppe } from 'lib/types/postmottakTypes';
import { describe, expect, it } from 'vitest';
import { StegGruppeIndikatorAksel } from './StegGruppeIndikatorAksel';

describe('StegGruppeIndikatorAksel', () => {
  it('skjuler stegindikatoren for behandlinger for bruker under 18 år', () => {
    const gruppe: FlytGruppe = { stegGruppe: 'UNDER18', skalVises: true, erFullført: false, steg: [] };
    const flyt: BehandlingFlytOgTilstand = {
      aktivGruppe: 'UNDER18',
      aktivtSteg: 'AVKLAR_UNDER18',
      behandlingVersjon: 1,
      flyt: [gruppe],
      prosessering: { status: 'FERDIG', ventendeOppgaver: [] },
      visning: { readOnly: false, typeBehandling: 'Under18', visVentekort: false },
    };

    const { container } = render(
      <StegGruppeIndikatorAksel behandlingsreferanse="123" stegGrupper={[gruppe]} flytRespons={flyt} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it.each([false, true])(
    'skjuler stegindikatoren når kun én steggruppe er synlig (ekstra gruppe: %s)',
    (ekstraGruppe) => {
      const gruppe: FlytGruppe = { stegGruppe: 'AVKLAR_TEMA', skalVises: true, erFullført: false, steg: [] };
      const grupper: FlytGruppe[] = ekstraGruppe
        ? [gruppe, { stegGruppe: 'AVKLAR_SAK', skalVises: false, erFullført: false, steg: [] }]
        : [gruppe];
      const flyt: BehandlingFlytOgTilstand = {
        aktivGruppe: 'AVKLAR_TEMA',
        aktivtSteg: 'AVKLAR_TEMA',
        behandlingVersjon: 1,
        flyt: grupper,
        prosessering: { status: 'FERDIG', ventendeOppgaver: [] },
        visning: { readOnly: false, typeBehandling: 'Journalføring', visVentekort: false },
      };

      const { container } = render(
        <StegGruppeIndikatorAksel behandlingsreferanse="123" stegGrupper={grupper} flytRespons={flyt} />
      );

      expect(container).toBeEmptyDOMElement();
    }
  );

  it.each([false, true])('viser stegindikatoren bare når flere steggrupper er synlige (%s)', (skalVises) => {
    const grupper: FlytGruppe[] = [
      { stegGruppe: 'AVKLAR_TEMA', skalVises, erFullført: true, steg: [] },
      { stegGruppe: 'AVKLAR_SAK', skalVises, erFullført: false, steg: [] },
    ];
    const flyt: BehandlingFlytOgTilstand = {
      aktivGruppe: 'AVKLAR_SAK',
      aktivtSteg: 'AVKLAR_SAK',
      behandlingVersjon: 1,
      flyt: grupper,
      prosessering: { status: 'FERDIG', ventendeOppgaver: [] },
      visning: { readOnly: false, typeBehandling: 'Journalføring', visVentekort: false },
    };

    const { container } = render(
      <StegGruppeIndikatorAksel behandlingsreferanse="123" stegGrupper={grupper} flytRespons={flyt} />
    );

    if (skalVises) {
      expect(screen.getByRole('link', { name: 'Avklar tema' })).toHaveAttribute('href', '/postmottak/123/AVKLAR_TEMA');
      expect(screen.getByRole('link', { name: 'Avklar sak' })).toHaveAttribute('href', '/postmottak/123/AVKLAR_SAK');
    } else {
      expect(container).toBeEmptyDOMElement();
    }
  });
});
