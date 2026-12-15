import { logError } from 'lib/serverutlis/logger';
import { devOpprettBehandling1112 } from 'lib/services/unntaksvurderingservice/unntaksvurderingservice';
import { isLocal } from 'lib/utils/environment';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(_req: NextRequest, props: { params: Promise<{ saksnummer: string }> }) {
  if (!isLocal()) {
    return NextResponse.json({ message: 'Finnes bare lokalt' }, { status: 404 });
  }

  const { saksnummer } = await props.params;
  try {
    const res = await devOpprettBehandling1112(saksnummer);
    const body = await res.text();
    if (!res.ok) {
      return NextResponse.json(
        { type: 'ERROR', status: res.status, apiException: { message: body || res.statusText } },
        { status: res.status }
      );
    }
    return NextResponse.json({ type: 'SUCCESS', status: res.status, data: JSON.parse(body) }, { status: res.status });
  } catch (error) {
    logError('unntaksvurdering/api/dev/opprett feilet', error);
    return NextResponse.json(
      { type: 'ERROR', status: 500, apiException: { message: 'Fikk ikke kontakt med aap-unntaksvurdering' } },
      { status: 500 }
    );
  }
}
