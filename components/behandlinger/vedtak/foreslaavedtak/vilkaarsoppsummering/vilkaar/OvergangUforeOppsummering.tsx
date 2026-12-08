'use client';

import { OvergangUforeTidligereVurdering } from 'components/behandlinger/sykdom/overgangufore/OvergangUforeTidligereVurdering';
import { TidligereVurdering } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurdering';
import { TidligereVurderinger } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/TidligereVurderinger';
import { Vurderingsperiode } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/kort/Vurderingsperiode';
import { Begrunnelse } from 'components/behandlinger/vedtak/foreslaavedtak/vilkaarsoppsummering/vilkaar/Begrunnelse';
import type { AvklaringsbehovVurdering } from 'lib/types/vilkaarsoppsummering';

interface Props {
  kort: AvklaringsbehovVurdering;
}

export const OvergangUforeOppsummering = ({ kort }: Props) =>
  kort.vurderinger.map((periode, index) => (
    <Vurderingsperiode key={index} kort={kort} periode={periode}>
      {periode.innhold.type === 'OvergangUføreInnhold' ? (
        <OvergangUforeTidligereVurdering
          fraDato={periode.fom ?? ''}
          begrunnelse={periode.innhold.begrunnelse}
          brukerHarSøktOmUføretrygd={periode.innhold.brukerHarSøktOmUføretrygd}
          brukerHarFåttVedtakOmUføretrygd={periode.innhold.brukerHarFåttVedtakOmUføretrygd}
          brukerRettPåAAP={periode.innhold.brukerRettPåAAP}
        />
      ) : (
        <Begrunnelse innhold={periode.innhold} />
      )}
      <TidligereVurderinger>
        {periode.tidligereVurderinger.map((tidligere, tidligereIndex) => (
          <TidligereVurdering key={tidligereIndex} vurdering={tidligere}>
            {tidligere.innhold.type === 'OvergangUføreInnhold' ? (
              <OvergangUforeTidligereVurdering
                fraDato={tidligere.fom ?? ''}
                begrunnelse={tidligere.innhold.begrunnelse}
                brukerHarSøktOmUføretrygd={tidligere.innhold.brukerHarSøktOmUføretrygd}
                brukerHarFåttVedtakOmUføretrygd={tidligere.innhold.brukerHarFåttVedtakOmUføretrygd}
                brukerRettPåAAP={tidligere.innhold.brukerRettPåAAP}
              />
            ) : (
              <Begrunnelse innhold={tidligere.innhold} />
            )}
          </TidligereVurdering>
        ))}
      </TidligereVurderinger>
    </Vurderingsperiode>
  ));
