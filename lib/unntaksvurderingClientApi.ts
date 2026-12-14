import { clientFetch } from 'lib/clientApi';
import { BesluttRequest, LagreRelevansRequest, LagreVilkarRequest } from 'lib/types/unntaksvurderingTypes';

const base = (saksnummer: string, behandlingId: string) =>
  `/unntaksvurdering/api/${encodeURIComponent(saksnummer)}/${encodeURIComponent(behandlingId)}`;

export function unntaksvurderingLagreRelevansClient(
  saksnummer: string,
  behandlingId: string,
  body: LagreRelevansRequest
) {
  return clientFetch<void>(`${base(saksnummer, behandlingId)}/relevans`, 'POST', body);
}

export function unntaksvurderingLagreVilkarClient(saksnummer: string, behandlingId: string, body: LagreVilkarRequest) {
  return clientFetch<void>(`${base(saksnummer, behandlingId)}/vilkar`, 'POST', body);
}

export function unntaksvurderingDevOpprettBehandlingClient(saksnummer: string) {
  return clientFetch<{ behandlingId: string; arenasaksnummer: string; status: string }>(
    `/unntaksvurdering/api/${encodeURIComponent(saksnummer)}/dev/opprett`,
    'POST'
  );
}

export function unntaksvurderingBesluttClient(saksnummer: string, behandlingId: string, body: BesluttRequest) {
  return clientFetch<void>(`${base(saksnummer, behandlingId)}/beslutt`, 'POST', body);
}
