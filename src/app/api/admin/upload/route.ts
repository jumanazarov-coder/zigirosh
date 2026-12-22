import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdminClient, isSupabaseConfigured } from '@/lib/db/supabase';
import { writeAuditLog } from '@/lib/db/repository';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(['owner', 'content_manager']);
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Fayl tanlanmadi.' }, { status: 400 });
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json({ error: 'Faqat JPG, PNG, WebP yoki AVIF rasmlar qabul qilinadi.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Fayl hajmi 5 MB dan oshmasligi kerak.' }, { status: 400 });
    }

    const ext = file.type.split('/')[1] === 'jpeg' ? 'jpg' : file.type.split('/')[1];
    const fileName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    let publicUrl = '';
    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdminClient();
      const { error } = await sb.storage.from('restaurant-media').upload(fileName, bytes, {
        contentType: file.type,
        upsert: false,
      });
      if (error) {
        return NextResponse.json({ error: 'Rasmni yuklashda xatolik yuz berdi.' }, { status: 500 });
      }
      const { data } = sb.storage.from('restaurant-media').getPublicUrl(fileName);
      publicUrl = data.publicUrl;
    } else {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, fileName), bytes);
      publicUrl = `/uploads/${fileName}`;
    }

    await writeAuditLog(admin.email, 'upload_media', 'media', fileName, { publicUrl, size: file.size });
    return NextResponse.json({ ok: true, url: publicUrl });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
