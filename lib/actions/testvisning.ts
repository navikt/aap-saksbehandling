'use server';

import { cookies } from 'next/headers';
import { isLocal } from 'lib/utils/environment';
import { TestVisningBasePath } from 'lib/types/testvisning';

/*
 * Lagrer testvisning i cookie. Brukes for å velge om man vil se behandlinger eller saker ved lokal utvikling.
 */
export async function lagreTestvisning(basePath: TestVisningBasePath) {
  if (typeof basePath !== 'string') {
    throw new Error('Base path må være en streng');
  }

  const cookieStore = await cookies();
  cookieStore.set('test-view', basePath, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: true,
    sameSite: 'lax',
    secure: !isLocal(),
  });
}
