import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
  createCategoryAdmin,
  createGalleryAdmin,
  deleteGalleryAdmin,
  listAuditLogsAdmin,
  listCategoriesAdmin,
  listGalleryAdmin,
  listTestimonialsAdmin,
  updateTestimonialAdmin,
  writeAuditLog,
} from '@/lib/db/repository';
import type { GalleryAsset } from '@/types/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin(['owner', 'content_manager']);
    const [categories, gallery, testimonials, auditLogs] = await Promise.all([
      listCategoriesAdmin(),
      listGalleryAdmin(),
      listTestimonialsAdmin(),
      listAuditLogsAdmin(40),
    ]);
    return NextResponse.json({ categories, gallery, testimonials, auditLogs });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(['owner', 'content_manager']);
    const body = (await req.json()) as {
      type: 'category' | 'gallery' | 'testimonial_toggle' | 'gallery_delete';
      name_uz?: string;
      description_uz?: string;
      title_uz?: string;
      caption_uz?: string;
      media_url?: string;
      source_type?: GalleryAsset['source_type'];
      id?: string;
      is_approved?: boolean;
    };

    if (body.type === 'category' && body.name_uz) {
      await createCategoryAdmin(body.name_uz.trim(), body.description_uz);
      await writeAuditLog(admin.email, 'create_category', 'category', undefined, { name_uz: body.name_uz });
    } else if (body.type === 'gallery' && body.title_uz && body.media_url) {
      await createGalleryAdmin({
        title_uz: body.title_uz.trim(),
        caption_uz: body.caption_uz,
        media_url: body.media_url.trim(),
        source_type: body.source_type || 'original_photo',
      });
      await writeAuditLog(admin.email, 'create_gallery_asset', 'gallery', undefined, { title_uz: body.title_uz });
    } else if (body.type === 'gallery_delete' && body.id) {
      await deleteGalleryAdmin(body.id);
      await writeAuditLog(admin.email, 'delete_gallery_asset', 'gallery', body.id);
    } else if (body.type === 'testimonial_toggle' && body.id !== undefined) {
      await updateTestimonialAdmin(body.id, Boolean(body.is_approved));
      await writeAuditLog(admin.email, 'toggle_testimonial', 'testimonial', body.id, { is_approved: body.is_approved });
    }

    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
