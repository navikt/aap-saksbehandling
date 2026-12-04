import 'server-only';

import { apiFetch } from 'lib/services/apiFetch';
import {
  BesluttRequest,
  LagreRelevansRequest,
  LagreVilkarRequest,
  RelevansGrunnlag,
  VilkarGrunnlag,
  Vurdering1112,
} from 'lib/types/unntaksvurderingTypes';

const unntaksvurderingApiBaseUrl = process.env.UNNTAKSVURDERING_API_BASE_URL;
const unntaksvurderingApiScope = process.env.UNNTAKSVURDERING_API_SCOPE ?? '';

const url = (saksnummer: string, sti = '') =>
  `${unntaksvurderingApiBaseUrl}/api/11-12/${encodeURIComponent(saksnummer)}${sti}`;

export const hentVurdering1112 = (saksnummer: string) =>
  apiFetch<Vurdering1112>(url(saksnummer), unntaksvurderingApiScope, 'GET');

export const hentRelevansGrunnlag = (saksnummer: string) =>
  apiFetch<RelevansGrunnlag>(url(saksnummer, '/relevans'), unntaksvurderingApiScope, 'GET');

export const lagreRelevans = (saksnummer: string, body: LagreRelevansRequest) =>
  apiFetch<void>(url(saksnummer, '/relevans'), unntaksvurderingApiScope, 'POST', body);

export const hentVilkarGrunnlag = (saksnummer: string) =>
  apiFetch<VilkarGrunnlag>(url(saksnummer, '/vilkar'), unntaksvurderingApiScope, 'GET');

export const lagreVilkar = (saksnummer: string, body: LagreVilkarRequest) =>
  apiFetch<void>(url(saksnummer, '/vilkar'), unntaksvurderingApiScope, 'POST', body);

export const beslutt = (saksnummer: string, body: BesluttRequest) =>
  apiFetch<void>(url(saksnummer, '/beslutt'), unntaksvurderingApiScope, 'POST', body);
