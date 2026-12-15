import { describe, expect, it } from 'vitest';
import { FatteVedtakGrunnlag } from 'lib/types/types';
import { JaEllerNei } from 'lib/utils/form';
import { BeslutterFormFields } from 'components/behandlinger/vedtak/beslutter/Beslutter';
import {
  finnVurderingerSomMåVurderes,
  mapFormFieldsTilLøsBehov,
  mapGrunnlagTilFormFields,
  mapMellomlagringTilFormFields,
} from 'components/behandlinger/vedtak/beslutter/beslutterUtils';

const grunnlag: FatteVedtakGrunnlag = {
  harGjortVilkårsvurderingerPåBehandling: false,
  harTilgangTilÅSaksbehandle: true,
  historikk: [],
  vurderteAvklaringsbehov: ['5003', '5006', '5001'],
  vurderinger: [
    { definisjon: '5003', godkjent: true, begrunnelse: null, grunner: null },
    { definisjon: '5006', godkjent: false, begrunnelse: 'Mangler', grunner: [{ årsak: 'ANNET' }] },
    { definisjon: '5001' },
  ],
};

describe('mapGrunnlagTilFormFields', () => {
  it('mapper godkjent, begrunnelse og grunner fra grunnlaget', () => {
    expect(mapGrunnlagTilFormFields(grunnlag).totrinnsvurderinger).toEqual([
      { definisjon: '5003', godkjent: JaEllerNei.Ja, begrunnelse: '', grunner: undefined },
      { definisjon: '5006', godkjent: JaEllerNei.Nei, begrunnelse: 'Mangler', grunner: ['ANNET'] },
      { definisjon: '5001', godkjent: undefined, begrunnelse: '', grunner: undefined },
    ]);
  });
});

describe('mapMellomlagringTilFormFields', () => {
  const fraGrunnlag = mapGrunnlagTilFormFields(grunnlag);

  it('lar mellomlagrede verdier overstyre grunnlaget per definisjon', () => {
    const resultat = mapMellomlagringTilFormFields(
      {
        totrinnsvurderinger: [
          {
            definisjon: '5001',
            godkjent: JaEllerNei.Nei,
            begrunnelse: 'Utkast',
            grunner: ['MANGLENDE_UTREDNING'],
            endretSidenSist: false,
          },
        ],
      },
      fraGrunnlag
    );

    expect(resultat.totrinnsvurderinger[0]).toEqual(fraGrunnlag.totrinnsvurderinger[0]);
    expect(resultat.totrinnsvurderinger[1]).toEqual(fraGrunnlag.totrinnsvurderinger[1]);
    expect(resultat.totrinnsvurderinger[2]).toEqual({
      definisjon: '5001',
      godkjent: JaEllerNei.Nei,
      begrunnelse: 'Utkast',
      grunner: ['MANGLENDE_UTREDNING'],
    });
  });

  it('ignorerer mellomlagrede vurderinger som ikke finnes i grunnlaget', () => {
    const resultat = mapMellomlagringTilFormFields(
      { totrinnsvurderinger: [{ definisjon: '5002', godkjent: JaEllerNei.Ja, endretSidenSist: false }] },
      fraGrunnlag
    );

    expect(resultat).toEqual(fraGrunnlag);
  });

  it('returnerer grunnlaget når mellomlagringen er tom', () => {
    expect(mapMellomlagringTilFormFields({}, fraGrunnlag)).toEqual(fraGrunnlag);
  });
});

describe('finnVurderingerSomMåVurderes', () => {
  const definisjoner = ['5003', '5006', '5001'] as const;
  const lagSkjema = (...godkjent: (JaEllerNei | undefined)[]): BeslutterFormFields => ({
    totrinnsvurderinger: godkjent.map((verdi, i) => ({
      definisjon: definisjoner[i],
      godkjent: verdi,
      endretSidenSist: false,
    })),
  });

  it.each([
    ['ingen vurderinger er gjort', [undefined, undefined, undefined], [0, 1, 2]],
    ['alle er godkjent', [JaEllerNei.Ja, JaEllerNei.Ja, JaEllerNei.Ja], []],
    ['første er underkjent og resten ubesvart', [JaEllerNei.Nei, undefined, undefined], []],
    ['kun siste er godkjent', [undefined, undefined, JaEllerNei.Ja], [0, 1]],
    ['ubesvart mellom godkjente', [JaEllerNei.Ja, undefined, JaEllerNei.Ja], [1]],
    ['alle etter godkjent er ubesvart', [JaEllerNei.Ja, undefined, undefined], [1, 2]],
    ['én er underkjent og resten ubesvart', [undefined, JaEllerNei.Ja, JaEllerNei.Nei], []],
  ])('når %s', (_, godkjent, forventedeIndekser) => {
    expect(finnVurderingerSomMåVurderes(lagSkjema(...godkjent))).toEqual(
      forventedeIndekser.map((index) => ({ index, definisjon: definisjoner[index] }))
    );
  });
});

describe('mapFormFieldsTilLøsBehov', () => {
  it('sender godkjent vurdering uten begrunnelse og grunner', () => {
    const resultat = mapFormFieldsTilLøsBehov(
      {
        totrinnsvurderinger: [
          {
            definisjon: '5003',
            godkjent: JaEllerNei.Ja,
            begrunnelse: 'Skal ikke med',
            grunner: ['ANNET'],
            endretSidenSist: false,
          },
        ],
      },
      3,
      'ref-1'
    );

    expect(resultat).toEqual({
      behandlingVersjon: 3,
      referanse: 'ref-1',
      behov: { behovstype: '5099', vurderinger: [{ definisjon: '5003', godkjent: true }] },
    });
  });

  it('sender underkjent vurdering med begrunnelse og grunner', () => {
    const resultat = mapFormFieldsTilLøsBehov(
      {
        totrinnsvurderinger: [
          {
            definisjon: '5006',
            godkjent: JaEllerNei.Nei,
            begrunnelse: 'Mangler',
            grunner: ['ANNET', 'FEIL_LOVANVENDELSE'],
            endretSidenSist: false,
          },
        ],
      },
      1,
      'ref-1'
    );

    expect(resultat.behov).toEqual({
      behovstype: '5099',
      vurderinger: [
        {
          definisjon: '5006',
          godkjent: false,
          begrunnelse: 'Mangler',
          grunner: [{ årsak: 'ANNET' }, { årsak: 'FEIL_LOVANVENDELSE' }],
        },
      ],
    });
  });

  it('utelater vurderinger det ikke er tatt stilling til', () => {
    const resultat = mapFormFieldsTilLøsBehov(
      {
        totrinnsvurderinger: [
          { definisjon: '5003', godkjent: JaEllerNei.Ja, endretSidenSist: false },
          { definisjon: '5006', godkjent: undefined, endretSidenSist: false },
        ],
      },
      1,
      'ref-1'
    );

    expect(resultat.behov).toMatchObject({ vurderinger: [{ definisjon: '5003', godkjent: true }] });
    expect('vurderinger' in resultat.behov && resultat.behov.vurderinger).toHaveLength(1);
  });
});
