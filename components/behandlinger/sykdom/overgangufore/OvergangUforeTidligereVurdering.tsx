import { VStack } from '@navikt/ds-react';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { SpørsmålOgSvar } from 'components/sporsmaalogsvar/SpørsmålOgSvar';
import { OvergangUføreVedtakResultat } from 'lib/types/types';

type Props = {
  fraDato: string;
  begrunnelse: string;
  brukerHarSøktOmUføretrygd: boolean;
  brukerHarFåttVedtakOmUføretrygd: OvergangUføreVedtakResultat | undefined | null;
  brukerRettPåAAP: boolean | undefined | null;
};

const vedtakResultatTekst: Record<NonNullable<OvergangUføreVedtakResultat>, string> = {
  NEI: 'Nei',
  JA_INNVILGET_FULL: 'Ja, brukeren har fått innvilget full uføretrygd',
  JA_INNVILGET_GRADERT: 'Ja, brukeren har fått innvilget gradert uføretrygd',
  JA_AVSLAG: 'Ja, brukeren har fått avslag på uføretrygd',
};

export const OvergangUforeTidligereVurdering = ({
  fraDato,
  begrunnelse,
  brukerHarSøktOmUføretrygd,
  brukerHarFåttVedtakOmUføretrygd,
  brukerRettPåAAP,
}: Props) => {
  return (
    <VStack gap="space-20">
      <SpørsmålOgSvar spørsmål="Vurderingen gjelder fra?" svar={formaterDatoForFrontend(fraDato)} />
      <SpørsmålOgSvar spørsmål="Vilkårsvurdering" svar={begrunnelse} />
      <SpørsmålOgSvar spørsmål="Har brukeren søkt om uføretrygd?" svar={brukerHarSøktOmUføretrygd ? 'Ja' : 'Nei'} />
      {brukerHarFåttVedtakOmUføretrygd && (
        <SpørsmålOgSvar
          spørsmål="Har brukeren fått vedtak på søknaden om uføretrygd?"
          svar={vedtakResultatTekst[brukerHarFåttVedtakOmUføretrygd]}
        />
      )}
      {/*TODO: Denne ser ikke helt riktig ut. Skal spørsmålet under vises kun når brukerRettPåAAP er false? Og ikke vises når brukerRettPåAAP er false?*/}
      {brukerRettPåAAP === true ||
        (brukerRettPåAAP === false && (
          <SpørsmålOgSvar
            spørsmål="Har brukeren rett til AAP under behandling av krav om uføretrygd etter § 11-18?"
            svar={brukerRettPåAAP ? 'Ja' : 'Nei'}
          />
        ))}
    </VStack>
  );
};
