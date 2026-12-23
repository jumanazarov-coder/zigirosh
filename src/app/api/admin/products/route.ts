import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createProductAdmin, listAllProductsAdmin, writeAuditLog } from '@/lib/db/repository';
import type { Product } from '@/types/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin(['owner', 'content_manager', 'operator']);
    const products = await listAllProductsAdmin();
    return NextResponse.json({ products }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(['owner', 'content_manager']);
    const body = (await req.json()) as {
      category_id: string;
      name_uz: string;
      short_description_uz: string;
      image_url?: string;
      price_uzs?: number | null;
      price_type?: Product['price_type'];
      price_display_uz?: string | null;
      measurement_unit_uz?: string;
      servings_count?: number | null;
      online_order_enabled?: boolean;
      is_published?: boolean;
      is_draft?: boolean;
    };

    if (!body.name_uz || !body.category_id || !body.short_description_uz) {
      return NextResponse.json({ error: 'Taom nomi, kategoriyasi va tavsifini kiriting.' }, { status: 400 });
    }

    const created = await createProductAdmin({
      category_id: body.category_id,
      name_uz: body.name_uz.trim(),
      short_description_uz: body.short_description_uz.trim(),
      image_url: body.image_url?.trim() || '/images/zigir-osh.webp',
      price_uzs: body.price_uzs && body.price_uzs > 0 ? Math.round(body.price_uzs) : null,
      price_type: body.price_type || 'fixed',
      price_display_uz: body.price_display_uz || null,
      measurement_unit_uz: body.measurement_unit_uz || '1 porsiya',
      servings_count: body.servings_count ?? null,
      online_order_enabled: Boolean(body.online_order_enabled && body.price_uzs && body.price_uzs > 0),
      is_published: body.is_published ?? true,
      is_draft: body.is_draft ?? false,
    });

    await writeAuditLog(admin.email, 'create_product', 'product', undefined, { name_uz: body.name_uz }).catch(() => {});
    revalidatePath('/');
    return NextResponse.json({ ok: true, product: created }, { status: 201 });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
