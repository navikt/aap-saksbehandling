import { hentBrevForSak } from 'lib/services/saksbehandlingservice/saksbehandlingService';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_: NextRequest, props: { params: Promise<{ saksnummer: string }> }) {
  const { saksnummer } = await props.params;
  const res = await hentBrevForSak(saksnummer);
  return NextResponse.json(res, {
    status: res.status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
