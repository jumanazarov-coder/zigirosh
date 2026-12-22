import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listCeremoniesAdmin, updateCeremonyAdmin, writeAuditLog } from '@/lib/db/repository';
import type { CeremonyInquiry } from '@/types/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin(['owner', 'operator']);
    const inquiries = await listCeremoniesAdmin();
    return NextResponse.json({ inquiries }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(['owner', 'operator']);
    const body = (await req.json()) as {
      id: string;
      status: CeremonyInquiry['status'];
      admin_note?: string;
    };
    await Promise.all([
      updateCeremonyAdmin(body.id, body.status, body.admin_note),
      writeAuditLog(admin.email, 'update_ceremony_inquiry', 'ceremony_inquiry', body.id, { status: body.status }).catch(() => {}),
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
