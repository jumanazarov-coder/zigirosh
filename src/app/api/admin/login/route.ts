import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin, setAdminSessionCookie } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { writeAuditLog } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (!checkRateLimit(`admin-login:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: 'Juda köp uriniş. Bir daqiqadan söng qayta urinib köring.' },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim();
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email va parolni kiriting.' }, { status: 400 });
    }

    const session = await authenticateAdmin(email, password);
    if (!session) {
      return NextResponse.json({ error: 'Login yoki parol notöğri.' }, { status: 401 });
    }

    await setAdminSessionCookie(session, req);
    await writeAuditLog(session.email, 'admin_login', 'auth', session.email).catch((err) => {
      console.error('[admin/login] audit log warning:', err);
    });

    return NextResponse.json({
      ok: true,
      admin: {
        email: session.email,
        fullName: session.fullName,
        roleId: session.roleId,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Kirişda xatolik yuz berdi.' }, { status: 500 });
  }
}
