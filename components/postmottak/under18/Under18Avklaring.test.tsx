import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { StegType, Under18Grunnlag } from 'lib/types/postmottakTypes';
import { usePostmottakLøsBehovOgGåTilNesteSteg } from 'hooks/postmottak/PostmottakLøsBehovOgGåTilNesteStegHook';
import { Under18Avklaring } from './Under18Avklaring';
import { PostmottakFlytResponse, setPostmottakMockFlytResponse } from 'vitestSetup';
import { formaterDatoForFrontend } from 'lib/utils/date';

const send = vi.hoisted(() => vi.fn());
const hookState: Pick<
  ReturnType<typeof usePostmottakLøsBehovOgGåTilNesteSteg>,
  'status' | 'isLoading' | 'løsBehovOgGåTilNesteStegError'
> = vi.hoisted(() => ({
  status: undefined,
  isLoading: false,
  løsBehovOgGåTilNesteStegError: undefined,
}));
vi.mock('hooks/postmottak/PostmottakLøsBehovOgGåTilNesteStegHook', () => ({
  usePostmottakLøsBehovOgGåTilNesteSteg: () => ({ løsBehovOgGåTilNesteSteg: send, ...hookState }),
}));
const grunnlag: Under18Grunnlag = {
  behandling: {
    aktivtSteg: 'AVKLAR_UNDER18',
    status: 'UTREDES',
    referanse: 'forelder',
    versjon: 4,
    åpneBehov: [],
    vent: [],
    prosesseringFeilet: false,
  },
  søknader: [],
};
const samtykkespørsmål = 'Er samtykket vedlagt og signert av foreldre med foreldreansvar?';

function visUnder18(
  aldersgruppe: NonNullable<Under18Grunnlag['aldersgrunnlag']>['aldersgruppe'],
  testGrunnlag = grunnlag,
  readOnly = false,
  aktivtSteg: StegType = aldersgruppe === 'SAMTYKKE' ? 'AVKLAR_UNDER18_SAMTYKKE' : 'AVKLAR_UNDER18',
  steg: 'AVKLAR_UNDER18' | 'AVKLAR_UNDER18_SAMTYKKE' = aldersgruppe === 'SAMTYKKE'
    ? 'AVKLAR_UNDER18_SAMTYKKE'
    : 'AVKLAR_UNDER18'
) {
  setPostmottakMockFlytResponse({
    ...PostmottakFlytResponse,
    aktivGruppe: 'UNDER18',
    aktivtSteg,
    behandlingVersjon: testGrunnlag.behandling.versjon,
    visning: { ...PostmottakFlytResponse.visning, typeBehandling: 'Under18', readOnly },
  });
  return render(
    <Under18Avklaring
      behandlingsreferanse={testGrunnlag.behandling.referanse}
      behandlingsVersjon={testGrunnlag.behandling.versjon}
      grunnlag={testGrunnlag}
      foreldreansvar={null}
      aldersgruppe={aldersgruppe}
      steg={steg}
      readOnly={readOnly}
    />
  );
}

beforeEach(() => {
  send.mockClear();
  hookState.status = undefined;
  hookState.isLoading = false;
  hookState.løsBehovOgGåTilNesteStegError = undefined;
});

afterEach(() => {
  vi.useRealTimers();
});

it.each([
  { fødselsdato: '2009-03-08', aldersgruppe: 'SAMTYKKE' as const, alder: '17 år og 9 måneder' },
  { fødselsdato: '2009-03-09', aldersgruppe: 'FOR_UNG' as const, alder: '17 år og 8 måneder' },
  { fødselsdato: '2008-12-08', aldersgruppe: 'FYLT_18' as const, alder: '18 år og 0 måneder' },
  { fødselsdato: '2009-11-08', aldersgruppe: 'FOR_UNG' as const, alder: '17 år og 1 måned' },
])('viser alder i hele år og måneder for $fødselsdato', ({ fødselsdato, aldersgruppe, alder }) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 8, 12));
  visUnder18(aldersgruppe, {
    ...grunnlag,
    aldersgrunnlag: { aldersgruppe, fødselsdato },
  });

  expect(screen.getByText('Barnets alder')).toBeVisible();
  expect(screen.getByText(`${alder} (${formaterDatoForFrontend(fødselsdato)})`)).toBeVisible();
});

it('krever bekreftelse før søknaden henlegges for en som er for ung', async () => {
  const user = userEvent.setup();
  visUnder18('FOR_UNG');
  expect(screen.getByRole('heading', { name: 'Henlegg søknaden' })).toBeVisible();
  expect(screen.getByText(/Brukeren er under 17 år og 9 måneder og kan ikke søke om AAP/)).toBeVisible();
  const knapp = screen.getByRole('button', { name: 'Henlegg søknaden' });
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  await user.click(knapp);
  const dialog = await screen.findByRole('dialog', { name: 'Vil du henlegge søknaden?' });
  expect(dialog).toHaveAccessibleDescription(
    'Når du henlegger vil det ikke opprettes en sak og søknaden bli journalført på generell sak. Du kan ikke angre henleggelsen, brukeren må da søke på nytt.'
  );
  const avbryt = within(dialog).getByRole('button', { name: 'Avbryt' });
  const henlegg = within(dialog).getByRole('button', { name: 'Henlegg' });
  expect(within(dialog).getAllByRole('button').slice(-2)).toEqual([avbryt, henlegg]);
  expect(avbryt).toHaveFocus();
  expect(henlegg).toHaveAttribute('data-color', 'danger');
  expect(send).not.toHaveBeenCalled();
  await user.click(within(dialog).getByRole('button', { name: 'Henlegg' }));
  expect(send).toHaveBeenCalledExactlyOnceWith({
    referanse: 'forelder',
    behandlingVersjon: 4,
    behov: {
      behovstype: '1344',
      situasjon: 'SØKER_FOR_UNG',
      søkerVilFortsette: false,
    },
  });
});

it('kan avbryte henleggelsen uten å sende en løsning', async () => {
  const user = userEvent.setup();
  visUnder18('FOR_UNG');
  const knapp = screen.getByRole('button', { name: 'Henlegg søknaden' });
  await user.click(knapp);
  const dialog = await screen.findByRole('dialog', { name: 'Vil du henlegge søknaden?' });
  await user.click(within(dialog).getByRole('button', { name: 'Avbryt' }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(send).not.toHaveBeenCalled();
  expect(knapp).toBeVisible();
});

it('oppretter sak uten bekreftelsesdialog når søkeren har fylt 18 og vil fortsette', async () => {
  const user = userEvent.setup();
  visUnder18('FYLT_18');
  const spørsmål = screen.getByRole('radiogroup', {
    name: 'Søkeren har fylt 18 år. Vil søkeren fortsette med søknaden?',
  });
  await user.click(within(spørsmål).getByRole('radio', { name: 'Ja' }));
  await user.click(screen.getByRole('button', { name: 'Opprett sak' }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      behov: {
        behovstype: '1344',
        situasjon: 'SØKER_FYLT_18',
        søkerVilFortsette: true,
      },
    })
  );
});

it('krever bekreftelse før henleggelse når søkeren har fylt 18 og ikke vil fortsette', async () => {
  const user = userEvent.setup();
  visUnder18('FYLT_18');
  const spørsmål = screen.getByRole('radiogroup', {
    name: 'Søkeren har fylt 18 år. Vil søkeren fortsette med søknaden?',
  });
  await user.click(within(spørsmål).getByRole('radio', { name: 'Nei' }));
  await user.click(screen.getByRole('button', { name: 'Henlegg søknaden' }));

  expect(send).not.toHaveBeenCalled();
  const dialog = await screen.findByRole('dialog', { name: 'Vil du henlegge søknaden?' });
  expect(within(dialog).getByText(/Du kan ikke angre henleggelsen, brukeren må da søke på nytt./)).toBeVisible();
  await user.click(within(dialog).getByRole('button', { name: 'Henlegg' }));

  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      behov: {
        behovstype: '1344',
        situasjon: 'SØKER_FYLT_18',
        søkerVilFortsette: false,
      },
    })
  );
});

it.each(['FYLT_18', 'SAMTYKKE'] as const)('viser valideringsfeilen ved spørsmålet for %s', async (situasjon) => {
  const user = userEvent.setup();
  visUnder18(situasjon);
  const spørsmål = screen.getByRole('radiogroup', {
    name: situasjon === 'SAMTYKKE' ? samtykkespørsmål : 'Søkeren har fylt 18 år. Vil søkeren fortsette med søknaden?',
  });
  const knapp = screen.getByRole('button', {
    name: situasjon === 'SAMTYKKE' ? 'Opprett ny sak' : 'Opprett sak',
  });

  await user.click(knapp);

  expect(await within(spørsmål).findByText('Velg ja eller nei.')).toBeVisible();
  expect(send).not.toHaveBeenCalled();

  await user.click(within(spørsmål).getByRole('radio', { name: 'Ja' }));
  await user.click(knapp);

  expect(within(spørsmål).queryByText('Velg ja eller nei.')).not.toBeInTheDocument();
  expect(send).toHaveBeenCalledTimes(1);
});

it('viser felles statusmelding mens prosesseringen pågår', () => {
  hookState.status = 'POLLING';
  hookState.isLoading = true;
  visUnder18('SAMTYKKE');

  expect(screen.getByText('Maskinen bruker litt lengre tid på å jobbe enn vanlig.')).toBeVisible();
});

it('viser felles feil ved innsending', () => {
  hookState.løsBehovOgGåTilNesteStegError = {
    message: 'Kunne ikke lagre løsningen',
  };
  visUnder18('SAMTYKKE');

  expect(screen.getByText('Kunne ikke lagre løsningen')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Opprett ny sak' })).toBeVisible();
});

it('kan registrere samtykke', async () => {
  const user = userEvent.setup();
  visUnder18('SAMTYKKE');
  expect(screen.queryByRole('heading', { name: 'Opprett ny sak' })).not.toBeInTheDocument();
  await user.click(
    within(screen.getByRole('radiogroup', { name: samtykkespørsmål })).getByRole('radio', { name: 'Ja' })
  );
  expect(screen.getByRole('heading', { name: 'Opprett ny sak' })).toBeVisible();
  expect(screen.getByText('Når søknaden med signert samtykke er på plass, vil ny sak opprettes.')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Opprett ny sak' }));
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      behov: {
        behovstype: '1345',
        beggeForeldreSamtykket: true,
      },
    })
  );
});

it.each([{ søknader: [{ journalpostId: 12 }] }, { søknader: [{ journalpostId: 11 }, { journalpostId: 12 }] }])(
  'registrerer manglende samtykke uten å velge søknadsjournalposter',
  async ({ søknader }) => {
    const user = userEvent.setup();
    visUnder18('SAMTYKKE', {
      ...grunnlag,
      samtykkevurdering: { beggeForeldreSamtykket: false },
      søknader,
    });
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.click(
      within(screen.getByRole('radiogroup', { name: samtykkespørsmål })).getByRole('radio', { name: 'Nei' })
    );
    expect(screen.getByText('Hent inn samtykke')).toBeVisible();
    const liste = screen.getByRole('list');
    expect(liste.tagName).toBe('OL');
    expect(
      within(liste)
        .getAllByRole('listitem')
        .map((punkt) => punkt.textContent)
    ).toEqual([
      'Send søknaden og samtykkeskjema i posten til foresatte. Mens du gjør dette vil behandlingen ligge på vent.',
      'Når søknaden kommer tilbake vil behandlingen tas av vent.',
      'Er signert samtykke på plass kan saken opprettes.',
    ]);
    expect(screen.queryByRole('heading', { name: 'Opprett ny sak' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sett behandlingen på vent' }));
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        behov: {
          behovstype: '1345',
          beggeForeldreSamtykket: false,
        },
      })
    );
  }
);

it.each(['FOR_UNG', 'SAMTYKKE', 'FYLT_18'] as const)('viser ikke et manuelt aldersspørsmål for %s', (situasjon) => {
  visUnder18(situasjon);

  expect(screen.queryByRole('radiogroup', { name: /Er brukeren over 17 år og 9 måneder/ })).not.toBeInTheDocument();
});

it('viser ikke søknadsavklaring når aldersgruppen krever samtykke', () => {
  visUnder18('SAMTYKKE', grunnlag, false, 'AVKLAR_UNDER18', 'AVKLAR_UNDER18');

  expect(screen.queryByRole('heading', { name: 'Avklar søknaden' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Opprett ny sak' })).not.toBeInTheDocument();
});

it('viser fødselsdato og henleggelse når backendens aldersgruppe er FOR_UNG', () => {
  visUnder18('FOR_UNG', {
    ...grunnlag,
    aldersgrunnlag: { aldersgruppe: 'FOR_UNG', fødselsdato: '2009-01-01' },
  });
  expect(screen.getByText(/år og \d+ måned(?:er)? \(01\.01\.2009\)/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Henlegg søknaden' })).toBeVisible();
  expect(
    screen.queryByRole('radiogroup', { name: 'Søkeren har fylt 18 år. Vil søkeren fortsette med søknaden?' })
  ).not.toBeInTheDocument();
});

it('viser tidligere samtykke uten redigeringsknapper når behandlingen er skrivebeskyttet', async () => {
  const user = userEvent.setup();
  visUnder18('SAMTYKKE', { ...grunnlag, samtykkevurdering: { beggeForeldreSamtykket: true } }, true);
  const spørsmål = screen.getByRole('radiogroup', {
    name: /Er samtykket vedlagt og signert av foreldre med foreldreansvar/,
  });

  expect(within(spørsmål).getByRole('radio', { name: 'Ja' })).toBeChecked();
  await user.click(within(spørsmål).getByRole('radio', { name: 'Nei' }));

  expect(within(spørsmål).getByRole('radio', { name: 'Ja' })).toBeChecked();
  expect(screen.queryByRole('radiogroup', { name: /Er brukeren over 17 år og 9 måneder/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Opprett ny sak' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Endre' })).not.toBeInTheDocument();
  expect(send).not.toHaveBeenCalled();
});

it('kan endre og avbryte en tidligere vurdering med de vanlige knappene', async () => {
  const user = userEvent.setup();
  visUnder18(
    'SAMTYKKE',
    { ...grunnlag, samtykkevurdering: { beggeForeldreSamtykket: false } },
    false,
    'OPPRETT_UNDER18_SAK'
  );
  const spørsmål = screen.getByRole('radiogroup', {
    name: /Er samtykket vedlagt og signert av foreldre med foreldreansvar/,
  });

  expect(within(spørsmål).getByRole('radio', { name: 'Nei' })).toBeChecked();
  expect(screen.queryByRole('button', { name: 'Sett behandlingen på vent' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Endre' }));
  await user.click(within(spørsmål).getByRole('radio', { name: 'Ja' }));
  expect(screen.getByRole('button', { name: 'Opprett ny sak' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Avbryt' }));

  expect(within(spørsmål).getByRole('radio', { name: 'Nei' })).toBeChecked();
  expect(screen.getByRole('button', { name: 'Endre' })).toBeVisible();
  expect(send).not.toHaveBeenCalled();
});
