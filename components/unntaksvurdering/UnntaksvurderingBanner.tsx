import { ChevronRightIcon } from '@navikt/aksel-icons';
import { BodyShort, CopyButton, HStack, Label } from '@navikt/ds-react';
import { Vurdering1112 } from 'lib/types/unntaksvurderingTypes';
import { storForbokstavIHvertOrd } from 'lib/utils/string';

import styles from 'components/saksinfobanner/SaksinfoBanner.module.css';

interface Props {
  person: Vurdering1112['person'];
}

export const UnntaksvurderingBanner = ({ person }: Props) => (
  <div className={styles.saksinfobanner}>
    <div className={styles.saksinfo}>
      <HStack gap="space-8" align="center">
        <Label size="small">{person?.navn ? storForbokstavIHvertOrd(person.navn) : 'Ukjent navn'}</Label>
        {person && (
          <CopyButton
            copyText={person.fødselsnummer}
            size="xsmall"
            text={person.fødselsnummer}
            iconPosition="right"
            className={styles.copybutton}
          />
        )}
        <ChevronRightIcon className={styles.chevron} aria-hidden />
        <BodyShort size="small">Unntaksvurdering § 11-12</BodyShort>
      </HStack>
    </div>
  </div>
);
