import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { updateProductAdmin, writeAuditLog } from '@/lib/db/repository';
import type { Product } from '@/types/database';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(['owner', 'content_manager']);
    const { id } = await context.params;
    const patch = (await req.json()) as Partial<Product>;

    if (patch.price_uzs !== undefined && patch.price_uzs !== null && patch.price_uzs <= 0) {
      return NextResponse.json({ error: 'Narx 0 dan katta bölişi kerak.' }, { status: 400 });
    }

    const [updated] = await Promise.all([
      updateProductAdmin(id, patch),
      writeAuditLog(admin.email, 'update_product', 'product', id, patch as Record<string, unknown>).catch(() => {}),
    ]);
    revalidatePath('/');
    return NextResponse.json({ ok: true, product: updated });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
