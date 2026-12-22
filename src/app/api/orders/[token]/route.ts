import { NextRequest, NextResponse } from 'next/server';
import { getOrderTrackingByToken } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const tracking = await getOrderTrackingByToken(token);
    if (!tracking) {
      return NextResponse.json({ error: 'Buyurtma topilmadi.' }, { status: 404 });
    }
    return NextResponse.json(tracking, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Xatolik yuz berdi.' }, { status: 500 });
  }
}
