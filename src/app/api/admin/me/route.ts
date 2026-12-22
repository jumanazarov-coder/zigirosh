import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getDatabaseStatus } from '@/lib/db/repository';
import { isTelegramConfigured } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    admin: {
      email: session.email,
      fullName: session.fullName,
      roleId: session.roleId,
    },
    database: getDatabaseStatus(),
    telegramConfigured: isTelegramConfigured(),
  });
}
