import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getAdminDashboardStats, listOrdersAdmin } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin(['owner', 'operator']);
    const [orders, stats] = await Promise.all([listOrdersAdmin(), getAdminDashboardStats()]);
    return NextResponse.json({ orders, stats }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
