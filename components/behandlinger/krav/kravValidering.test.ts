import { describe, expect, it } from 'vitest';
import { KravGrunnlag, RelevantKrav, SøknadUtenKrav } from 'lib/types/types';
import { kravVurderingTilFormFields, KravVurderingFormFields } from 'components/behandlinger/krav/vurderKravUtils';
import { byggKravUtkast, finnKravSomMåAvslås, validerKrav } from 'components/behandlinger/krav/kravValidering';
import { JaEllerNei, MuligRettFraTilbakedateresValg } from 'lib/utils/form';

function krav(referanse: string, dato: string, overrides: Partial<RelevantKrav> = {}): RelevantKrav {
  return {
    type: 'RELEVANT_KRAV',
    harAvslag11_27: false,
    referanse,
    journalpostId: { identifikator: `jp-${referanse}` },
    begrunnelse: 'Begrunnelse',
    opprettet: '2025-04-01T10:30:00Z',
    muligRettFra: dato,
    søknadsdato: { dato, årsak: 'SøknadMottatt', begrunnelse: '' },
    vurdertAv: 'Z000000',
    vurdertIBehandling: { id: 1 },
    ...overrides,
  };
}

function søknad(referanse: string, mottattDato: string): SøknadUtenKrav {
  return { journalpostId: { identifikator: `jp-${referanse}` }, mottattTidspunkt: `${mottattDato}T12:00:00` };
}

function grunnlag(vurderinger: RelevantKrav[], søknader: SøknadUtenKrav[], overrides: Partial<KravGrunnlag> = {}) {
  return {
    harTilgangTilÅSaksbehandle: true,
    nyeVurderinger: vurderinger,
    vedtatteVurderinger: [],
    gjeldendeVurderinger: vurderinger,
    søknader,
    søknaderUtenKravvurdering: [],
    harFlereIkkeAvslåtteKrav: false,
    ...overrides,
  } satisfies KravGrunnlag;
}

function skjema(vurderinger: RelevantKrav[]): Record<string, KravVurderingFormFields> {
  return Object.fromEntries(vurderinger.map((v) => [v.referanse, kravVurderingTilFormFields(v)]));
}

const tilleggsopplysning = (felter: KravVurderingFormFields): KravVurderingFormFields => ({
  ...felter,
  skalVurderesForNyEllerGjenopptattAAPRettighet: JaEllerNei.Nei,
});

function valider(g: KravGrunnlag, vurderinger: Record<string, KravVurderingFormFields>, migrert = false) {
  return validerKrav(g, byggKravUtkast(g, vurderinger), migrert).map((f) => f.message);
}

describe('validerKrav', () => {
  const a = krav('a', '2025-03-01');
  const b = krav('b', '2025-03-15');
  const søknader = [søknad('a', '2025-03-01'), søknad('b', '2025-03-15')];

  it('godtar to relevante krav med ulik søknadsdato og stigende mulig rett fra', () => {
    const g = grunnlag([a, b], søknader);
    expect(valider(g, skjema([a, b]))).toEqual([]);
  });

  it('K1: krever minst ett relevant krav', () => {
    const g = grunnlag([a], [søknad('a', '2025-03-01')]);
    const vurderinger = { a: tilleggsopplysning(kravVurderingTilFormFields(a)) };

    expect(valider(g, vurderinger)).toContain('Saken må ha minst ett relevant krav.');
  });

  it('K1: krever ikke relevant krav når saken ikke har søknader eller vurderinger', () => {
    expect(valider(grunnlag([], []), {})).toEqual([]);
  });

  it('regner en søknad satt til relevant som relevant krav selv om utkastet mangler søknadsdato', () => {
    const g = grunnlag([a], [søknad('a', '2025-03-01')]);
    const vurderinger = {
      a: { ...kravVurderingTilFormFields(a), søknadsdatoDato: '', søknadsdatoÅrsak: '' },
    };

    expect(valider(g, vurderinger)).toEqual([]);
  });

  it('K2: tidligste søknad kan ikke være tilleggsopplysning, selv om et annet krav er relevant', () => {
    const g = grunnlag([a, b], søknader);
    const vurderinger = { ...skjema([a, b]), a: tilleggsopplysning(kravVurderingTilFormFields(a)) };

    expect(valider(g, vurderinger)).toEqual(['Søknaden med tidligst søknadsdato kan ikke være en tilleggsopplysning.']);
  });

  it('K2: bruker kravets søknadsdato for relevante krav, så et krav med tidligere søknadsdato kan ligge først', () => {
    const tidligereSøknadsdato = krav('b', '2025-02-01', { muligRettFra: '2025-02-01' });
    const g = grunnlag([a, tidligereSøknadsdato], søknader);

    expect(valider(g, skjema([a, tidligereSøknadsdato]))).toEqual([]);
  });

  it('K3: to relevante krav kan ikke ha samme søknadsdato', () => {
    const likDato = krav('b', '2025-03-01');
    const g = grunnlag([a, likDato], søknader);

    expect(valider(g, skjema([a, likDato]))).toEqual(['To relevante krav kan ikke ha samme søknadsdato (01.03.2025).']);
  });

  it('K4: nyere krav kan ikke ha mulig rett fra før eller lik det eldre kravet', () => {
    const g = grunnlag([a, b], søknader);
    const vurderinger = skjema([a, b]);
    vurderinger.a = {
      ...vurderinger.a,
      muligRettFraTilbakedateres: MuligRettFraTilbakedateresValg.IkkeIStandTilÅSøkeTidligere,
      overstyrDato: '20.02.2025',
    };
    vurderinger.b = {
      ...vurderinger.b,
      muligRettFraTilbakedateres: MuligRettFraTilbakedateresValg.IkkeIStandTilÅSøkeTidligere,
      overstyrDato: '20.02.2025',
    };

    const feil = valider(g, vurderinger);
    expect(feil).toHaveLength(1);
    expect(feil[0]).toContain('søknadsdato 15.03.2025');
    expect(feil[0]).toContain('søknadsdato 01.03.2025');
  });

  it('K4: nyere krav kan ha tidligere mulig rett fra enn søknadsdato så lenge det er senere enn det eldre kravet', () => {
    const g = grunnlag([a, b], søknader);
    const vurderinger = skjema([a, b]);
    vurderinger.b = {
      ...vurderinger.b,
      muligRettFraTilbakedateres: MuligRettFraTilbakedateresValg.MisvisendeOpplysninger,
      overstyrDato: '10.03.2025',
    };

    expect(valider(g, vurderinger)).toEqual([]);
  });

  it('hopper over K2–K4 for saker med migrert krav', () => {
    const likDato = krav('b', '2025-03-01');
    const g = grunnlag([a, likDato], søknader);

    expect(valider(g, skjema([a, likDato]), true)).toEqual([]);
  });

  it('teller en søknad uten svar ikke med, slik som backend', () => {
    const utenSvar = søknad('ny', '2025-01-01');
    const g = grunnlag([a], [søknad('a', '2025-03-01'), utenSvar], { søknaderUtenKravvurdering: [utenSvar] });
    const vurderinger = {
      ...skjema([a]),
      'jp-ny': { ...kravVurderingTilFormFields(a), skalVurderesForNyEllerGjenopptattAAPRettighet: '' },
    };

    expect(valider(g, vurderinger)).toEqual([]);
  });
});

describe('finnKravSomMåAvslås', () => {
  const utkast = (...krav: { referanse: string; søknadsdato: string; harAvslag11_27?: boolean }[]) =>
    krav.map((k) => ({ muligRettFra: k.søknadsdato, harAvslag11_27: false, ...k }));

  it('er tom med ett krav uten avslag', () => {
    expect(finnKravSomMåAvslås(utkast({ referanse: 'a', søknadsdato: '2025-03-01' }))).toEqual([]);
  });

  it('inneholder alle krav uten avslag unntatt det med senest søknadsdato', () => {
    const resultat = finnKravSomMåAvslås(
      utkast(
        { referanse: 'c', søknadsdato: '2025-05-01' },
        { referanse: 'a', søknadsdato: '2025-03-01' },
        { referanse: 'b', søknadsdato: '2025-04-01' }
      )
    );
    expect(resultat.map((k) => k.referanse)).toEqual(['a', 'b']);
  });

  it('ser bort fra krav som allerede har avslag', () => {
    const resultat = finnKravSomMåAvslås(
      utkast(
        { referanse: 'a', søknadsdato: '2025-03-01', harAvslag11_27: true },
        { referanse: 'b', søknadsdato: '2025-04-01' }
      )
    );
    expect(resultat).toEqual([]);
  });
});
