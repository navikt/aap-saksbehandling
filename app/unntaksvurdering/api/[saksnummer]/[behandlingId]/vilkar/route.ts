import { logError } from 'lib/serverutlis/logger';
import { lagreVilkar } from 'lib/services/unntaksvurderingservice/unntaksvurderingservice';
import { LagreVilkarRequest } from 'lib/types/unntaksvurderingTypes';
import { isServerError } from 'lib/utils/api';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, props: { params: Promise<{ saksnummer: string; behandlingId: string }> }) {
  const { saksnummer, behandlingId } = await props.params;
  try {
    const body: LagreVilkarRequest = await req.json();
    const res = await lagreVilkar(saksnummer, behandlingId, body);
    if (isServerError(res)) {
      logError(`unntaksvurdering/api/vilkar ${res.status} - ${res.apiException.code}: ${res.apiException.message}`);
    }
    return NextResponse.json(res, { status: res.status });
  } catch (error) {
    logError('error i route', error);
    return NextResponse.json({ message: JSON.stringify(error) }, { status: 500 });
  }
}
