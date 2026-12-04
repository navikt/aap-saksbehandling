import { clientFetch } from 'lib/clientApi';
import { BesluttRequest, LagreRelevansRequest, LagreVilkarRequest } from 'lib/types/unntaksvurderingTypes';

const base = (saksnummer: string) => `/unntaksvurdering/api/${encodeURIComponent(saksnummer)}`;

export function unntaksvurderingLagreRelevansClient(saksnummer: string, body: LagreRelevansRequest) {
  return clientFetch<void>(`${base(saksnummer)}/relevans`, 'POST', body);
}

export function unntaksvurderingLagreVilkarClient(saksnummer: string, body: LagreVilkarRequest) {
  return clientFetch<void>(`${base(saksnummer)}/vilkar`, 'POST', body);
}

export function unntaksvurderingBesluttClient(saksnummer: string, body: BesluttRequest) {
  return clientFetch<void>(`${base(saksnummer)}/beslutt`, 'POST', body);
}
