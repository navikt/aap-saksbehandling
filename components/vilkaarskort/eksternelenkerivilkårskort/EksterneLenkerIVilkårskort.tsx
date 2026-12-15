'use client';

import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { Link } from '@navikt/ds-react';
import type { StegTypeBeggeSteder } from 'lib/types/types';
import { loggUmamiEksternLenkeKlikk } from 'lib/utils/umami/lenkeKlikk';

import styles from 'components/vilkaarskort/eksternelenkerivilkårskort/EksterneLenkerIVilkårskort.module.css';
import { lenkerPerSteg } from 'components/vilkaarskort/eksternelenkerivilkårskort/lenkerPerSteg';

export const EksterneLenkerIVilkårskort = ({ steg }: { steg: StegTypeBeggeSteder }) => {
  const lenker = lenkerPerSteg[steg];
  if (!lenker) return null;

  return (
    <ul className={styles.lenkeliste}>
      {lenker.map((lenke, index) => (
        <li key={index}>
          <Link
            inlineText={true}
            href={lenke.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => loggUmamiEksternLenkeKlikk(steg, lenke.lenkeTekst)}
          >
            {lenke.lenkeTekst} <ExternalLinkIcon />
          </Link>
        </li>
      ))}
    </ul>
  );
};
