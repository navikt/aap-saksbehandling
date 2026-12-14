'use client';

import { VilkårsKort } from 'components/vilkaarskort/Vilkårskort';
import { Accordion, Button, Detail, HStack, VStack } from '@navikt/ds-react';
import { ForutgåendeDelvurderingForKrav } from 'lib/types/types';
import { formaterDatoForFrontend } from 'lib/utils/date';
import { TilhørighetsVurderingTabeller } from 'components/behandlinger/lovvalg-og-forutgaaende/TilhørighetsVurderingTabeller';
import { Dispatch, SetStateAction } from 'react';
import { Alert } from 'components/alert/Alert';

interface Props {
  delvurderinger: ForutgåendeDelvurderingForKrav[];
  setOverstyring: Dispatch<SetStateAction<boolean>>;
  visOverstyrKnapp?: boolean;
  visOverstyringsBehov?: boolean;
  harYrkesskade: boolean;
}
export const AutomatiskVurderingForutgåendeMedlemskap = ({
  delvurderinger,
  setOverstyring,
  visOverstyrKnapp,
  visOverstyringsBehov,
  harYrkesskade,
}: Props) => {
  const delvurderingerNyesteFørst = [...delvurderinger].sort((a, b) => b.relevantDato.localeCompare(a.relevantDato));
  return (
    <VilkårsKort heading={'Automatisk vurdering av forutgående medlemskap'} steg={'VURDER_MEDLEMSKAP'}>
      <VStack gap={'space-20'}>
        {harYrkesskade && (
          <Alert variant={'success'} title={'Bruker har yrkesskade'} className={'fit-content'}>
            Brukeren har en yrkesskade med godkjent årsakssammenheng med den nedsatte arbeidsevnen. Vilkåret i § 11-2 om
            forutgående medlemskap gjelder ikke.
          </Alert>
        )}

        {delvurderingerNyesteFørst.length > 0 && (
          <Accordion size={'small'} indent={false}>
            {delvurderingerNyesteFørst.map(({ relevantDato, delvurdering }, index) => (
              <Accordion.Item key={`${relevantDato}-${index}`} defaultOpen={index === 0}>
                <Accordion.Header>Gjelder fra {formaterDatoForFrontend(relevantDato)}</Accordion.Header>
                <Accordion.Content>
                  <VStack gap={'space-20'} paddingBlock={'space-12'}>
                    {!delvurdering.kanBehandlesAutomatisk && !harYrkesskade && (
                      <Alert variant={'warning'} title={'Til manuell vurdering'} className={'fit-content'}>
                        Opplysningene tilsier at det kan være tilhørighet utenfor Norge. Forutgående medlemskap må
                        vurderes manuelt.
                      </Alert>
                    )}
                    <TilhørighetsVurderingTabeller vurdering={delvurdering} />
                  </VStack>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion>
        )}
        {visOverstyrKnapp && (
          <HStack justify={'space-between'} align={'end'}>
            {visOverstyringsBehov ? (
              <Button variant={'secondary'} onClick={() => setOverstyring(false)}>
                Angre overstyring
              </Button>
            ) : (
              <Button variant={'secondary'} onClick={() => setOverstyring(true)}>
                Overstyr
              </Button>
            )}
            <Detail>Vurdert automatisk</Detail>
          </HStack>
        )}
      </VStack>
    </VilkårsKort>
  );
};
