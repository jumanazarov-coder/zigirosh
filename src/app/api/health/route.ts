import { NextResponse } from 'next/server';
import { getDatabaseStatus } from '@/lib/db/repository';
import { isTelegramConfigured } from '@/lib/telegram';

export async function GET() {
  const db = getDatabaseStatus();
  return NextResponse.json({
    ok: true,
    database: db,
    telegramConfigured: isTelegramConfigured(),
    timestamp: new Date().toISOString(),
  });
}
