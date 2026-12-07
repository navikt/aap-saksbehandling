'use client';

import { ReadMore, VStack } from '@navikt/ds-react';
import { Children, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export const TidligereVurderinger = ({ children }: Props) => {
  if (Children.count(children) === 0) {
    return null;
  }

  return (
    <ReadMore header="Tidligere vurderinger" size="small" defaultOpen={false}>
      <VStack gap="space-8">{children}</VStack>
    </ReadMore>
  );
};
