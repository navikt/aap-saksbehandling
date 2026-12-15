import { Box, Heading, HStack, Tag, VStack } from '@navikt/ds-react';
import { JaEllerNei } from 'lib/utils/form';
import { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';
import { BeslutterFormFields } from 'components/behandlinger/vedtak/beslutter/Beslutter';
import { useFlyt } from 'hooks/saksbehandling/FlytHook';
import styles from 'components/behandlinger/vedtak/beslutter/beslutterkort/BeslutterKort.module.css';

interface Props {
  tittel: string;
  children: ReactNode;
  index?: number;
}

export const BeslutterKort = ({ tittel, children, index }: Props) => {
  const { flyt } = useFlyt();
  const erAktivtSteg = flyt?.aktivtSteg === 'FATTE_VEDTAK';

  return (
    <Box
      role="region"
      aria-label={tittel}
      background={'default'}
      borderWidth={'1'}
      borderColor={'neutral-subtle'}
      borderRadius={'12'}
      padding={'space-12'}
      className={erAktivtSteg ? styles.aktivtSteg : undefined}
    >
      <VStack gap={'space-4'}>
        <HStack justify={'space-between'} paddingBlock={'space-4'}>
          <Heading level={'3'} size={'small'} data-testid="vilkår-heading">
            {tittel}
          </Heading>
          <HStack gap={'space-12'}>
            {index !== undefined && <StatusTagForRetur index={index} />}
            {index !== undefined && <StatusTagForBeslutter index={index} />}
          </HStack>
        </HStack>
        <VStack style={{ borderTop: '1px solid lightgray' }} paddingBlock={'space-16 space-0'}>
          {children}
        </VStack>
      </VStack>
    </Box>
  );
};

function StatusTagForRetur({ index }: { index: number }) {
  const form = useFormContext<BeslutterFormFields>();
  const endretSidenSist = form.watch(`totrinnsvurderinger.${index}.endretSidenSist`);

  if (endretSidenSist === true) {
    return (
      <Tag variant={'moderate'} data-color={'warning'} size={'small'}>
        Endret etter return
      </Tag>
    );
  }
}

function StatusTagForBeslutter({ index }: { index: number }) {
  const form = useFormContext<BeslutterFormFields>();
  const godkjentFormFieldValue = form.watch(`totrinnsvurderinger.${index}.godkjent`);

  if (godkjentFormFieldValue === undefined) {
    return (
      <Tag variant={'outline'} data-color={'info'} size={'small'}>
        Mangler vurdering av beslutter
      </Tag>
    );
  }

  if (godkjentFormFieldValue === JaEllerNei.Nei) {
    return (
      <Tag variant={'strong'} data-color={'danger'} size={'small'}>
        Ikke godkjent av beslutter
      </Tag>
    );
  }

  if (godkjentFormFieldValue === JaEllerNei.Ja) {
    return (
      <Tag variant={'strong'} data-color={'success'} size={'small'}>
        Godkjent av beslutter
      </Tag>
    );
  }
}
