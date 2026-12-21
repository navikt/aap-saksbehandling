import { Tag } from '@navikt/ds-react';
import { isAfter, parseISO } from 'date-fns';
import { useJournalposter } from 'context/postmottak/JournalposterContext';

export function NyJournalpostTag({ dato }: { dato?: string }) {
  const { behandlingOpprettet } = useJournalposter();

  if (!dato || !isAfter(parseISO(dato), parseISO(behandlingOpprettet))) return null;

  return (
    <Tag data-color="info" size="xsmall" variant="outline">
      Ny
    </Tag>
  );
}
