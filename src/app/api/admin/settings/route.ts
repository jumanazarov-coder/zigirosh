import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getPublicSiteData, updateBusinessSettingsAdmin, writeAuditLog } from '@/lib/db/repository';
import type { BusinessSettings } from '@/types/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin(['owner']);
    const data = await getPublicSiteData();
    return NextResponse.json({ settings: data.settings, hours: data.hours, exceptions: data.exceptions });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(['owner']);
    const patch = (await req.json()) as Partial<BusinessSettings>;
    await Promise.all([
      updateBusinessSettingsAdmin(patch),
      writeAuditLog(admin.email, 'update_business_settings', 'business_settings', '1').catch(() => {}),
    ]);
    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
