import { BodyShort } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { Vurdering1112 } from 'lib/types/unntaksvurderingTypes';

export const AvsluttetVarsel = ({ vurdering1112 }: { vurdering1112: Vurdering1112 }) => {
  if (vurdering1112.status !== 'AVSLUTTET') return null;

  return (
    <Alert variant="info">
      <BodyShort>Avsluttet – 11-12 er ikke relevant</BodyShort>
    </Alert>
  );
};
