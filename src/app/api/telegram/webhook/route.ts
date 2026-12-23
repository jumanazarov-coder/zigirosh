import { NextRequest, NextResponse } from 'next/server';
import type { Order, OrderItem, OrderStatus } from '@/types/database';
import { updateOrderStatusAdmin, writeAuditLog } from '@/lib/db/repository';
import { getSupabaseAdminClient, isSupabaseConfigured } from '@/lib/db/supabase';
import {
  editTelegramOrderMessage,
  getTelegramCredentials,
  TELEGRAM_SHORT_STATUS_LABELS,
} from '@/lib/telegram';

const ALLOWED_STATUSES: OrderStatus[] = [
  'confirmed',
  'preparing',
  'ready',
  'delivering',
  'completed',
  'cancelled',
];

async function fetchSupabaseOrderItems(orderId: string): Promise<OrderItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('order_items').select('*').eq('order_id', orderId);
    return (data || []) as OrderItem[];
  } catch {
    return [];
  }
}

async function isTelegramGroupAdmin(
  token: string,
  chatId: string,
  userId: string
): Promise<boolean> {
  if (!token || !chatId || !userId) return false;
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/getChatMember?chat_id=${encodeURIComponent(
        chatId
      )}&user_id=${encodeURIComponent(userId)}`
    );
    const json = (await res.json()) as {
      ok?: boolean;
      result?: { status?: string };
    };
    const role = json.result?.status;
    return Boolean(res.ok && json.ok && (role === 'creator' || role === 'administrator'));
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const secret = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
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
        message?: {
          message_id: number;
          chat: { id: number };
        };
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
    const messageChatId = String(cq.message?.chat?.id || '');
    const { token, chatId } = getTelegramCredentials();

    let isAuthorized = false;
    if (authorizedIds.length > 0) {
      isAuthorized = authorizedIds.includes(senderId);
    } else if (token && chatId && messageChatId === chatId) {
      // If TELEGRAM_AUTHORIZED_USER_IDS is not configured, verify via Telegram
      // that the click came from the configured admin group by a group admin/creator.
      isAuthorized = await isTelegramGroupAdmin(token, chatId, senderId);
    }

    if (!isAuthorized) {
      await answerCallback(
        cq.id,
        `Ruxsat berilmagan foydalanuvchi (ID: ${senderId}).`
      );
      return NextResponse.json({ ok: true });
    }

    const parts = cq.data.split(':');
    if (parts.length !== 3 || parts[0] !== 'order_status') {
      return NextResponse.json({ ok: true });
    }

    const [, orderId, nextStatus] = parts;
    if (!ALLOWED_STATUSES.includes(nextStatus as OrderStatus)) {
      await answerCallback(cq.id, 'Noto‘g‘ri holat.');
      return NextResponse.json({ ok: true });
    }

    const actor = `telegram:${cq.from?.username || senderId}`;
    const [updated, sbItems] = await Promise.all([
      updateOrderStatusAdmin({
        orderId,
        status: nextStatus as OrderStatus,
        changedBy: actor,
      }),
      fetchSupabaseOrderItems(orderId),
    ]);

    if (updated) {
      const fullOrder: Order =
        updated.items && updated.items.length > 0 ? updated : { ...updated, items: sbItems };
      const statusLabel = TELEGRAM_SHORT_STATUS_LABELS[nextStatus as OrderStatus] || nextStatus;

      await Promise.all([
        cq.message?.chat?.id && cq.message?.message_id
          ? editTelegramOrderMessage({
              chatId: cq.message.chat.id,
              messageId: cq.message.message_id,
              order: fullOrder,
            })
          : Promise.resolve(),
        answerCallback(cq.id, `Holati: ${statusLabel}`),
        writeAuditLog(actor, 'telegram_status_update', 'order', orderId, {
          status: nextStatus,
        }).catch(() => {}),
      ]);
    } else {
      await answerCallback(cq.id, 'Buyurtma topilmadi.');
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[Telegram webhook] error:', err);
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
