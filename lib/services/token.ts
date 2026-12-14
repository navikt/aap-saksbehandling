import { requestAzureOboToken, validateToken } from '@navikt/oasis';
import { headers } from 'next/headers';
import { getAccessTokenOrRedirectToLogin } from './azure/azuread';
import { logError, logWarning } from 'lib/serverutlis/logger';
import { hentLocalToken } from 'lib/services/localToken';
import { isLocal } from 'lib/utils/environment';

export type TokenResult = { ok: true; token: string } | { ok: false; error: Error; status?: 401 | 403 };

const NUMBER_OF_RETRIES = 3;

const getAzureOboToken = async (
  token: string,
  audience: string,
  url: string,
  retries: number
): Promise<TokenResult> => {
  const onBehalfOf = await requestAzureOboToken(token, audience);

  if (onBehalfOf.ok) {
    return { ok: true, token: onBehalfOf.token };
  }

  logWarning(`Henting av oboToken for ${url} feilet`, onBehalfOf.error);

  // AADSTS50105 kommer fra Entras error_description, videreformidlet via Texas og @navikt/oasis.
  // Oasis returnerer Error uten strukturert Entra-kode, så vi sjekker message.
  // Koden betyr manglende tildelt applikasjonstilgang; nye tokenforsøk vil ikke hjelpe.
  // Microsofts dokumentasjon: https://login.microsoftonline.com/error?code=50105
  if (onBehalfOf.error.message.includes('AADSTS50105:')) {
    return { ok: false, error: onBehalfOf.error, status: 403 };
  }

  if (retries === 0) {
    return {
      ok: false,
      error: new Error(`Henting av oboToken for ${url} feilet etter ${NUMBER_OF_RETRIES} forsøk`),
    };
  }
  return await getAzureOboToken(token, audience, url, retries - 1);
};

export const getToken = async (audience: string, url: string): Promise<TokenResult> => {
  if (isLocal()) {
    return hentLocalToken(audience);
  }

  const token = getAccessTokenOrRedirectToLogin(await headers());
  if (!token) {
    logError(`Token for ${url} mangler (undefined, null eller tom)`);
    return { ok: false, error: new Error('Token mangler') };
  }

  const validation = await validateToken(token);
  if (!validation.ok) {
    logError(`Token for ${url} validerte ikke (errortype='${validation.errorType}')`, validation.error);
    return {
      ok: false,
      error: new Error(`'Token validerte ikke`),
    };
  }

  return getAzureOboToken(token, audience, url, NUMBER_OF_RETRIES);
};
