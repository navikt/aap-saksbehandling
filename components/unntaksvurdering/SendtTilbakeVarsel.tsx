import { BodyLong, Heading } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { Vurdering1112 } from 'lib/types/unntaksvurderingTypes';

export const SendtTilbakeVarsel = ({ vurdering1112 }: { vurdering1112: Vurdering1112 }) => {
  const tilbakesending = vurdering1112.status === 'SENDT_TILBAKE' ? vurdering1112.tilbakesending : null;
  if (!tilbakesending) return null;

  return (
    <Alert variant="warning">
      <Heading size="xsmall" level="2" spacing>
        Sendt tilbake fra beslutter
      </Heading>
      <BodyLong style={{ whiteSpace: 'pre-wrap' }}>{tilbakesending.kommentar}</BodyLong>
    </Alert>
  );
};
