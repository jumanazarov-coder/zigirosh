import type { Order, OrderStatus } from '@/types/database';
import { formatPhoneHref } from '@/lib/format';
import { updateNotificationJobStatus } from '@/lib/db/repository';

export const TELEGRAM_STATUS_LABELS: Record<OrderStatus, string> = {
  new: '🟡 Yangi buyurtma',
  confirmed: '🔵 Tasdiqlangan',
  preparing: '🔥 Tayyorlanmoqda',
  ready: '📦 Tayyor',
  delivering: '🛵 Yetkazib berilmoqda',
  completed: '✅ Yakunlangan',
  cancelled: '❌ Bekor qilingan',
};

export const TELEGRAM_SHORT_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Yangi buyurtma',
  confirmed: 'Tasdiqlangan',
  preparing: 'Tayyorlanmoqda',
  ready: 'Tayyor',
  delivering: 'Yetkazib berilmoqda',
  completed: 'Yakunlangan',
  cancelled: 'Bekor qilingan',
};

export function buildOrderInlineKeyboard(orderId: string, status?: OrderStatus) {
  if (status === 'completed' || status === 'cancelled') {
    return { inline_keyboard: [] };
  }
  return {
    inline_keyboard: [
      [
        { text: '✅ Tasdiqlash', callback_data: `order_status:${orderId}:confirmed` },
        { text: '🔥 Tayyorlanmoqda', callback_data: `order_status:${orderId}:preparing` },
      ],
      [
        { text: '📦 Tayyor', callback_data: `order_status:${orderId}:ready` },
        { text: '🏁 Yakunlash', callback_data: `order_status:${orderId}:completed` },
      ],
      [{ text: '❌ Bekor qilish', callback_data: `order_status:${orderId}:cancelled` }],
    ],
  };
}

function formatTelegramUzs(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} so‘m`;
}

function toStandardUzbekLatin(str: string): string {
  return str
    .replace(/Ş/g, 'Sh')
    .replace(/ş/g, 'sh')
    .replace(/Ç/g, 'Ch')
    .replace(/ç/g, 'ch')
    .replace(/Ö/g, 'O‘')
    .replace(/ö/g, 'o‘')
    .replace(/Ğ/g, 'G‘')
    .replace(/ğ/g, 'g‘')
    .replace(/ʼ/g, '’');
}

function stripOuterQuotes(val: string): string {
  const t = val.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).trim();
  }
  return t;
}

export function getTelegramCredentials(): { token: string; chatId: string } {
  const token = stripOuterQuotes(process.env.TELEGRAM_BOT_TOKEN || '');
  const chatId = stripOuterQuotes(
    process.env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_ADMIN_CHAT_ID || ''
  );
  return { token, chatId };
}

export function isTelegramConfigured(): boolean {
  const { token, chatId } = getTelegramCredentials();
  return Boolean(token && chatId);
}

export interface TelegramDispatchResult {
  ok: boolean;
  skippedReason?: string;
  error?: string;
  messageId?: string;
  hasToken: boolean;
  hasChatId: boolean;
  chatIdTail?: string;
}

export function formatTelegramOrderMessage(order: Order): string {
  const itemsLines = (order.items || [])
    .map((it) => {
      const name = escapeHtml(toStandardUzbekLatin(String(it.product_name_snapshot || '')));
      const variant = it.variant_label_snapshot
        ? ` (${escapeHtml(toStandardUzbekLatin(String(it.variant_label_snapshot)))})`
        : '';
      return `• ${name}${variant} × ${it.quantity} — ${formatTelegramUzs(it.line_total_uzs)}`;
    })
    .join('\n');

  const telHref = escapeHtml(formatPhoneHref(order.customer_phone));
  const requestedTime =
    order.requested_time_type === 'scheduled' && order.requested_time_value
      ? toStandardUzbekLatin(order.requested_time_value)
      : 'Imkon qadar tezroq';

  const lines = [
    `🆕 <b>YANGI BUYURTMA — #${escapeHtml(order.order_ref)}</b>`,
    '━━━━━━━━━━━━━━━━━━',
    `👤 <b>Mijoz:</b> ${escapeHtml(toStandardUzbekLatin(order.customer_name))}`,
    `📞 <b>Tel:</b> <a href="${telHref}">${escapeHtml(order.customer_phone)}</a>`,
    '',
    '🍽 <b>TAOMLAR:</b>',
    itemsLines,
    '',
    `💰 <b>JAMI:</b> <b>${formatTelegramUzs(order.subtotal_uzs)}</b>`,
    '━━━━━━━━━━━━━━━━━━',
  ];

  if (order.delivery_method === 'delivery') {
    const addressVal = order.delivery_address
      ? escapeHtml(toStandardUzbekLatin(order.delivery_address))
      : 'Ko‘rsatilmagan';
    const landmarkVal = order.landmark
      ? ` (Mo‘ljal: ${escapeHtml(toStandardUzbekLatin(order.landmark))})`
      : '';
    lines.push('🛵 <b>Turi:</b> Yetkazib berish');
    lines.push(`📍 <b>Manzil:</b> ${addressVal}${landmarkVal}`);
  } else {
    lines.push('🏃 <b>Turi:</b> O‘zim olib ketaman');
  }

  lines.push(`⏰ <b>Vaqt:</b> ${escapeHtml(requestedTime)}`);

  if (order.customer_note && order.customer_note.trim()) {
    lines.push(`📝 <b>Izoh:</b> ${escapeHtml(toStandardUzbekLatin(order.customer_note.trim()))}`);
  }

  lines.push(`📌 <b>Holati:</b> ${TELEGRAM_STATUS_LABELS[order.status] || '🟡 Yangi buyurtma'}`);

  return lines.join('\n');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function dispatchTelegramOrderNotification(
  order: Order,
  options?: { deferJobUpdate?: boolean }
): Promise<TelegramDispatchResult> {
  const { token, chatId } = getTelegramCredentials();
  const chatIdTail = chatId ? chatId.slice(-6) : undefined;

  if (!token || !chatId) {
    const skippedReason = !token && !chatId
      ? 'Missing TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID'
      : !token
      ? 'Missing TELEGRAM_BOT_TOKEN'
      : 'Missing TELEGRAM_CHAT_ID';
    const result: TelegramDispatchResult = {
      ok: false,
      skippedReason,
      hasToken: Boolean(token),
      hasChatId: Boolean(chatId),
      chatIdTail,
    };
    console.log('[Telegram] dispatch result:', JSON.stringify(result));
    if (!options?.deferJobUpdate) {
      await updateNotificationJobStatus(order.id, 'skipped', skippedReason).catch(() => {});
    }
    return result;
  }

  const text = formatTelegramOrderMessage(order);
  const replyMarkup = buildOrderInlineKeyboard(order.id, order.status);

  let lastError = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          reply_markup: replyMarkup,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error_code?: number;
        result?: { message_id?: number };
        description?: string;
      };
      if (res.ok && json.ok) {
        const messageId = String(json.result?.message_id || '');
        if (!options?.deferJobUpdate) {
          await updateNotificationJobStatus(order.id, 'sent', undefined, messageId).catch((err) => {
            console.error('[Telegram] Failed to mark notification job sent:', err);
          });
        }
        const result: TelegramDispatchResult = {
          ok: true,
          messageId,
          hasToken: true,
          hasChatId: true,
          chatIdTail,
        };
        console.log('[Telegram] dispatch result:', JSON.stringify(result));
        return result;
      }
      lastError = `HTTP ${res.status}${json.error_code ? ` (${json.error_code})` : ''}: ${
        json.description || JSON.stringify(json)
      }`;
      console.error(
        `[Telegram] sendMessage failed (attempt ${attempt}/2, chat_id=${chatId}): ${lastError}`
      );
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error';
      console.error(`[Telegram] sendMessage network error (attempt ${attempt}/2):`, err);
    }
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  if (!options?.deferJobUpdate) {
    await updateNotificationJobStatus(order.id, 'failed', lastError).catch(() => {});
  }
  const result: TelegramDispatchResult = {
    ok: false,
    error: lastError,
    hasToken: true,
    hasChatId: true,
    chatIdTail,
  };
  console.log('[Telegram] dispatch result:', JSON.stringify(result));
  return result;
}

export async function editTelegramOrderMessage(params: {
  chatId: number | string;
  messageId: number;
  order: Order;
}): Promise<void> {
  const { token } = getTelegramCredentials();
  if (!token) return;

  const text = formatTelegramOrderMessage(params.order);
  const replyMarkup = buildOrderInlineKeyboard(params.order.id, params.order.status);

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: params.chatId,
        message_id: params.messageId,
        text,
        parse_mode: 'HTML',
        reply_markup: replyMarkup,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; description?: string };
    if (!res.ok || !json.ok) {
      if (!json.description?.includes('message is not modified')) {
        console.error('[Telegram] editMessageText failed:', json.description || res.status);
      }
    }
  } catch (err) {
    console.error('[Telegram] editMessageText error:', err);
  }
}
