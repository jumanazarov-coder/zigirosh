import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin, setAdminSessionCookie } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { writeAuditLog } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (!checkRateLimit(`admin-login:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: 'Juda ko‘p urinish. Bir daqiqadan so‘ng qayta urinib ko‘ring.' },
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
      return NextResponse.json({ error: 'Email yoki parol noto‘g‘ri.' }, { status: 401 });
    }

    await setAdminSessionCookie(session, req);
    await writeAuditLog(session.email, 'admin_login', 'auth', session.email);

    return NextResponse.json({
      ok: true,
      admin: {
        email: session.email,
        fullName: session.fullName,
        roleId: session.roleId,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Kirishda xatolik yuz berdi.' }, { status: 500 });
  }
}
