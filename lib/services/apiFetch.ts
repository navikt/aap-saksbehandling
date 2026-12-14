'use server';

import { logError, logWarning } from 'lib/serverutlis/logger';
import { ApiException, ErrorResponseBody, FetchResponse } from 'lib/utils/api';
import { getToken, TokenResult } from 'lib/services/token';

const NUMBER_OF_RETRIES = 3;
const REQUEST_TIMEOUT_MS = 60_000; // 60 sekunder, samme som RestClient default i Kelvin komponenter

export type CacheOptions = {
  revalidate: number;
  tags: string[];
};

export const apiFetch = async <ResponseType>(
  url: string,
  scope: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  requestBody?: object,
  cache?: CacheOptions
): Promise<FetchResponse<ResponseType>> => {
  const tokenResult = await getToken(scope, url);
  if (!tokenResult.ok) {
    return tokenFeilrespons(tokenResult, url);
  }
  const options = mapFetchOptions(method, tokenResult.token, requestBody, cache);

  return await fetchWithRetry<ResponseType>(url, options, NUMBER_OF_RETRIES);
};

export const apiFetchNoMemoization = async <ResponseType>(
  url: string,
  scope: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  requestBody?: object,
  cache?: CacheOptions
): Promise<FetchResponse<ResponseType>> => {
  const tokenResult = await getToken(scope, url);
  if (!tokenResult.ok) {
    return tokenFeilrespons(tokenResult, url);
  }
  const options = mapFetchOptions(method, tokenResult.token, requestBody, cache, new AbortController().signal);

  return await fetchWithRetry<ResponseType>(url, options, NUMBER_OF_RETRIES);
};

const fetchWithRetry = async <ResponseType>(
  url: string,
  options: RequestInit,
  retries: number
): Promise<FetchResponse<ResponseType>> => {
  try {
    const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    const combinedSignal = options.signal ? AbortSignal.any([options.signal, timeoutSignal]) : timeoutSignal;

    const response = await fetch(url, { ...options, signal: combinedSignal });

    if (response.status === 204 || (response.status === 202 && response.headers.get('content-length') === '0')) {
      return { type: 'SUCCESS', status: response.status, data: undefined as ResponseType };
    }

    if (!response.ok) {
      if (response.status === 403 && !response.headers.get('content-type')?.includes('json')) {
        return { type: 'ERROR', status: 403, apiException: { message: 'Du har ikke tilgang.' } };
      }
      const responseJson: ApiException = await response.json();
      const feilmelding = `klarte ikke å hente ${url}: ${responseJson.message} med status ${response.status}`;
      if (response.status >= 500) {
        logError(feilmelding);
      } else {
        logWarning(feilmelding);
      }
      return { type: 'ERROR', apiException: responseJson, status: response.status };
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('text')) {
      return { type: 'SUCCESS', status: response.status, data: (await response.text()) as ResponseType };
    }

    const responseJson: ResponseType = await response.json();

    return { type: 'SUCCESS', status: response.status, data: responseJson };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      logWarning(`Timeout mot ${url} etter ${REQUEST_TIMEOUT_MS / 1000} sekunder.`);

      return {
        type: 'ERROR',
        apiException: { message: 'Det tok for lang tid å få svar fra tjenesten. Prøv igjen om litt.' },
        status: 408, // Request Timeout
      };
    }

    // Fanger uhåndterte nettverksfeil som f.eks.: ECONNRESET, ETIMEDOUT, osv.
    logWarning(`Nettverksfeil mot ${url}: `, error);

    if (retries > 1 && options.method === 'GET') {
      const delayMs = (NUMBER_OF_RETRIES - retries + 1) * 1000; // Økende delay: 1s, 2s, 3s...
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return await fetchWithRetry(url, options, retries - 1);
    }

    logWarning(`For mange nettverksfeil (${options.method} ${url}): `, error);
    return {
      type: 'ERROR',
      apiException: { message: `Fikk ikke svar fra tjenesten. Prøv igjen om litt.` },
      status: 503, // Service Unavailable
    };
  }
};

export const apiFetchPdf = async (url: string, scope: string): Promise<Response> => {
  const tokenResult = await getToken(scope, url);
  if (!tokenResult.ok) {
    const feil = tokenFeilrespons(tokenResult, url);
    return new Response(feil.apiException.message, { status: feil.status });
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${tokenResult.token}`,
      Accept: 'application/pdf, application/json',
    },
    next: { revalidate: 0 },
  });

  if (response.ok) {
    return new Response(await response.blob());
  } else {
    logWarning(`kunne ikke lese pdf på url ${url}.`);
    const apiException: ApiException = await response.json();
    return new Response(apiException.message, { status: response.status });
  }
};

const tokenFeilrespons = (
  tokenResult: Extract<TokenResult, { ok: false }>,
  url: string
): ErrorResponseBody<ApiException> => {
  logWarning(`Uthenting av token feilet for ${url}`, tokenResult.error);
  return {
    type: 'ERROR',
    status: tokenResult.status ?? 401,
    apiException: {
      message:
        tokenResult.status === 403
          ? 'Du har ikke tilgang til tjenesten. Kontakt brukerstøtte hvis du mener dette er feil.'
          : 'Kunne ikke autentisere. Prøv igjen.',
    },
  };
};

const mapFetchOptions = (
  method: string,
  oboToken: string,
  requestBody?: object,
  cache?: CacheOptions,
  /**
   * Brukes for å gi signal om og unngå bruk av request memoization.
   * Se https://nextjs.org/docs/app/deep-dive/caching#request-memoization
   **/
  signal?: AbortSignal
): RequestInit => ({
  method,
  body: requestBody ? JSON.stringify(requestBody) : undefined,
  headers: {
    Authorization: `Bearer ${oboToken}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  next: { revalidate: cache?.revalidate ?? 0, tags: cache?.tags },
  signal: signal,
});
