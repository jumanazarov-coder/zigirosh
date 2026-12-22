import { NextRequest, NextResponse } from 'next/server';
import type { OrderStatus } from '@/types/database';
import { ORDER_STATUS_LABELS } from '@/lib/format';
import { updateOrderStatusAdmin, writeAuditLog } from '@/lib/db/repository';

const ALLOWED_STATUSES: OrderStatus[] = [
  'confirmed',
  'preparing',
  'ready',
  'delivering',
  'completed',
  'cancelled',
];

export async function POST(req: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    const headerSecret = req.headers.get('x-telegram-bot-api-secret-token');
    if (headerSecret !== secret) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  }

  try {
    const update = (await req.json()) as {
      callback_query?: {
        id: string;
        from?: { id: number; username?: string };
        data?: string;
      };
    };

    const cq = update.callback_query;
    if (!cq || !cq.data) {
      return NextResponse.json({ ok: true });
    }

    const authorizedIds = (process.env.TELEGRAM_AUTHORIZED_USER_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const senderId = String(cq.from?.id || '');
    if (authorizedIds.length === 0 || !authorizedIds.includes(senderId)) {
      await answerCallback(cq.id, 'Ruxsat berilmagan foydalanuvçi.');
      return NextResponse.json({ ok: true });
    }

    const parts = cq.data.split(':');
    if (parts.length !== 3 || parts[0] !== 'order_status') {
      return NextResponse.json({ ok: true });
    }

    const [, orderId, nextStatus] = parts;
    if (!ALLOWED_STATUSES.includes(nextStatus as OrderStatus)) {
      await answerCallback(cq.id, 'Notöğri holat.');
      return NextResponse.json({ ok: true });
    }

    const actor = `telegram:${cq.from?.username || senderId}`;
    const updated = await updateOrderStatusAdmin({
      orderId,
      status: nextStatus as OrderStatus,
      changedBy: actor,
    });

    if (updated) {
      await writeAuditLog(actor, 'telegram_status_update', 'order', orderId, { status: nextStatus });
      await answerCallback(cq.id, `Holat yangilandi: ${ORDER_STATUS_LABELS[nextStatus as OrderStatus]}`);
    } else {
      await answerCallback(cq.id, 'Buyurtma topilmadi.');
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}

async function answerCallback(callbackQueryId: string, text: string) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ callback_query_id: callbackQueryId, text }),
  }).catch(() => {});
}
