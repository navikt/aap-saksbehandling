import { beforeEach, describe, expect, it, vi } from 'vitest';
import { requestAzureOboToken, validateToken } from '@navikt/oasis';
import { headers } from 'next/headers';
import { getAccessTokenOrRedirectToLogin } from './azure/azuread';
import { getToken } from './token';
import { logWarning } from 'lib/serverutlis/logger';
import { hentSak } from './saksbehandlingservice/saksbehandlingService';
import { INGEN_TILGANG_DIGEST } from 'lib/utils/ingenTilgang';

vi.mock('server-only', () => ({}));
vi.mock('@navikt/oasis');
vi.mock('next/headers');
vi.mock('./azure/azuread');
vi.mock('./localToken');
vi.mock('lib/serverutlis/logger');
vi.mock('lib/utils/environment', () => ({ isLocal: () => false }));

const audience = 'api://behandlingsflyt/.default';
const url = 'http://behandlingsflyt/api/sak/test';

describe('getToken', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(headers).mockResolvedValue(new Headers());
    vi.mocked(getAccessTokenOrRedirectToLogin).mockReturnValue('brukertoken');
    vi.mocked(validateToken).mockResolvedValue({ ok: true, payload: {} });
  });

  it('returnerer 403 uten nye forsøk når Entra avviser applikasjonstilgang', async () => {
    const error = new Error('identity provider returned OAuth error: invalid_grant: AADSTS50105: access denied');
    vi.mocked(requestAzureOboToken).mockResolvedValue({ ok: false, error });

    expect(await getToken(audience, url)).toEqual({ ok: false, error, status: 403 });
    expect(requestAzureOboToken).toHaveBeenCalledExactlyOnceWith('brukertoken', audience);
    expect(logWarning).toHaveBeenCalledWith(`Henting av oboToken for ${url} feilet`, error);
  });

  it('prøver igjen og returnerer token ved forbigående feil', async () => {
    vi.mocked(requestAzureOboToken)
      .mockResolvedValueOnce({ ok: false, error: new Error('Midlertidig feil') })
      .mockResolvedValueOnce({ ok: true, token: 'obo-token' });

    expect(await getToken(audience, url)).toEqual({ ok: true, token: 'obo-token' });
    expect(requestAzureOboToken).toHaveBeenCalledTimes(2);
  });

  it('lar saksvisningen vise manglende tilgang i stedet for en uventet serverfeil', async () => {
    vi.mocked(requestAzureOboToken).mockResolvedValue({
      ok: false,
      error: new Error('AADSTS50105: access denied'),
    });

    await expect(hentSak('test')).rejects.toMatchObject({ digest: INGEN_TILGANG_DIGEST });
  });

  it('behandler ikke andre invalid_grant-feil som manglende applikasjonstilgang', async () => {
    vi.mocked(requestAzureOboToken).mockResolvedValue({
      ok: false,
      error: new Error('invalid_grant: AADSTS500133: Assertion is not within its valid time range'),
    });

    expect(await getToken(audience, url)).toEqual({
      ok: false,
      error: new Error(`Henting av oboToken for ${url} feilet etter 3 forsøk`),
    });
    expect(requestAzureOboToken).toHaveBeenCalledTimes(4);
  });
});
