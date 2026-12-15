import 'server-only';

import { apiFetch } from 'lib/services/apiFetch';
import {
  Behandlinger1112,
  BesluttRequest,
  LagreRelevansRequest,
  LagreVilkarRequest,
  RelevansGrunnlag,
  VilkarGrunnlag,
  Vurdering1112,
} from 'lib/types/unntaksvurderingTypes';

const unntaksvurderingApiBaseUrl = process.env.UNNTAKSVURDERING_API_BASE_URL;
const unntaksvurderingApiScope = process.env.UNNTAKSVURDERING_API_SCOPE ?? '';

const sakUrl = (saksnummer: string) => `${unntaksvurderingApiBaseUrl}/api/11-12/${encodeURIComponent(saksnummer)}`;

const url = (saksnummer: string, behandlingId: string, sti = '') =>
  `${sakUrl(saksnummer)}/${encodeURIComponent(behandlingId)}${sti}`;

export const hentBehandlinger1112 = (saksnummer: string) =>
  apiFetch<Behandlinger1112>(sakUrl(saksnummer), unntaksvurderingApiScope, 'GET');

export const hentVurdering1112 = (saksnummer: string, behandlingId: string) =>
  apiFetch<Vurdering1112>(url(saksnummer, behandlingId), unntaksvurderingApiScope, 'GET');

export const hentRelevansGrunnlag = (saksnummer: string, behandlingId: string) =>
  apiFetch<RelevansGrunnlag>(url(saksnummer, behandlingId, '/relevans'), unntaksvurderingApiScope, 'GET');

export const lagreRelevans = (saksnummer: string, behandlingId: string, body: LagreRelevansRequest) =>
  apiFetch<void>(url(saksnummer, behandlingId, '/relevans'), unntaksvurderingApiScope, 'POST', body);

export const hentVilkarGrunnlag = (saksnummer: string, behandlingId: string) =>
  apiFetch<VilkarGrunnlag>(url(saksnummer, behandlingId, '/vilkar'), unntaksvurderingApiScope, 'GET');

export const lagreVilkar = (saksnummer: string, behandlingId: string, body: LagreVilkarRequest) =>
  apiFetch<void>(url(saksnummer, behandlingId, '/vilkar'), unntaksvurderingApiScope, 'POST', body);

/** Bare lokalt: TestApp i aap-unntaksvurdering har et dev-endepunkt som oppretter behandling uten M2M-token. */
export const devOpprettBehandling1112 = (saksnummer: string) =>
  fetch(`${unntaksvurderingApiBaseUrl}/dev/11-12/${encodeURIComponent(saksnummer)}/opprett`, {
    method: 'POST',
    cache: 'no-store',
  });

export const beslutt = (saksnummer: string, behandlingId: string, body: BesluttRequest) =>
  apiFetch<void>(url(saksnummer, behandlingId, '/beslutt'), unntaksvurderingApiScope, 'POST', body);
