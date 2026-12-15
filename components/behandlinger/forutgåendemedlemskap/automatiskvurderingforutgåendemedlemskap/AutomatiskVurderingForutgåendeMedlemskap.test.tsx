import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AutomatiskLovvalgOgMedlemskapVurdering, ForutgåendeDelvurderingForKrav } from 'lib/types/types';
import { AutomatiskVurderingForutgåendeMedlemskap } from 'components/behandlinger/forutgåendemedlemskap/automatiskvurderingforutgåendemedlemskap/AutomatiskVurderingForutgåendeMedlemskap';
import { FeatureFlagProvider } from 'context/UnleashContext';
import { mockedFlags } from 'lib/services/unleash/unleashToggles';

const vurdering: AutomatiskLovvalgOgMedlemskapVurdering = {
  kanBehandlesAutomatisk: true,
  tilhørighetVurdering: [
    {
      indikasjon: 'I_NORGE',
      kilde: ['SØKNAD'],
      opplysning: 'opplysning',
      resultat: true,
      vurdertPeriode: 'INNEVÆRENDE_OG_FORRIGE_MND',
      visuellTidslinje: [],
    },
  ],
};
const delvurderinger: ForutgåendeDelvurderingForKrav[] = [{ relevantDato: '2025-01-01', delvurdering: vurdering }];

describe('Automatisk vurdering av forutgående medlemskap', () => {
  it('Skal vise overstyringsknapp', () => {
    render(
      <FeatureFlagProvider flags={mockedFlags}>
        <AutomatiskVurderingForutgåendeMedlemskap
          delvurderinger={delvurderinger}
          setOverstyring={() => {}}
          visOverstyrKnapp={true}
          visOverstyringsBehov={false}
          harYrkesskade={false}
        />
      </FeatureFlagProvider>
    );
    const button = screen.getByText('Overstyr');
    expect(button).toBeVisible();
  });

  it('Skal vise angre overstyringsknapp hvis det allerede er trykket overstyr', () => {
    render(
      <FeatureFlagProvider flags={mockedFlags}>
        <AutomatiskVurderingForutgåendeMedlemskap
          delvurderinger={delvurderinger}
          setOverstyring={() => {}}
          visOverstyrKnapp={true}
          visOverstyringsBehov={true}
          harYrkesskade={false}
        />
      </FeatureFlagProvider>
    );
    const button = screen.getByText('Angre overstyring');
    expect(button).toBeVisible();
  });

  it('Skal vise delvurderinger med nyeste først og advarsel per delvurdering', () => {
    const ikkeAutomatisk = { ...vurdering, kanBehandlesAutomatisk: false };
    render(
      <FeatureFlagProvider flags={mockedFlags}>
        <AutomatiskVurderingForutgåendeMedlemskap
          delvurderinger={[
            { relevantDato: '2025-01-01', delvurdering: vurdering },
            { relevantDato: '2025-06-01', delvurdering: ikkeAutomatisk },
          ]}
          setOverstyring={() => {}}
          visOverstyrKnapp={false}
          visOverstyringsBehov={false}
          harYrkesskade={false}
        />
      </FeatureFlagProvider>
    );
    const headers = screen.getAllByText(/Gjelder fra/);
    expect(headers).toHaveLength(2);
    expect(headers[0]).toHaveTextContent('01.06.2025');
    expect(screen.getByText(/må vurderes manuelt/)).toBeVisible();
  });

  it('Skal vise yrkesskade-alert uavhengig av delvurderinger', () => {
    render(
      <FeatureFlagProvider flags={mockedFlags}>
        <AutomatiskVurderingForutgåendeMedlemskap
          delvurderinger={[]}
          setOverstyring={() => {}}
          visOverstyrKnapp={false}
          visOverstyringsBehov={false}
          harYrkesskade={true}
        />
      </FeatureFlagProvider>
    );
    expect(screen.getByText(/Brukeren har en yrkesskade/)).toBeVisible();
  });
});
