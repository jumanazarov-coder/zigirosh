import type { Order } from '@/types/database';
import { formatUzs, ORDER_STATUS_LABELS } from '@/lib/format';
import { updateNotificationJobStatus } from '@/lib/db/repository';

function stripOuterQuotes(val: string): string {
  const t = val.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).trim();
  }
  return t;
}

function getTelegramCredentials(): { token: string; chatId: string } {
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
      const name = escapeHtml(String(it.product_name_snapshot || ''));
      const variant = it.variant_label_snapshot ? ` (${escapeHtml(String(it.variant_label_snapshot))})` : '';
      const unit = escapeHtml(String(it.unit_snapshot || ''));
      return `• ${name}${variant} × ${it.quantity} ${unit} — ${formatUzs(it.line_total_uzs)}`;
    })
    .join('\n');

  const deliveryType = order.delivery_method === 'delivery' ? 'Yetkazib beriş' : 'Özim olib ketaman';
  const addressVal = order.delivery_address ? escapeHtml(order.delivery_address) : 'Körsatilmagan';
  const landmarkVal = order.landmark ? ` (Möljal: ${escapeHtml(order.landmark)})` : '';
  const addressLine =
    order.delivery_method === 'delivery' ? `\nManzil: ${addressVal}${landmarkVal}` : '';
  const requestedTime =
    order.requested_time_type === 'scheduled' && order.requested_time_value
      ? order.requested_time_value
      : 'Imkon qadar tezroq';

  return [
    '<b>YANGI BUYURTMA</b>',
    '',
    `<b>Buyurtma raqami:</b> ${escapeHtml(order.order_ref)}`,
    `<b>Mijoz:</b> ${escapeHtml(order.customer_name)}`,
    `<b>Telefon:</b> ${escapeHtml(order.customer_phone)}`,
    '',
    '<b>Taomlar:</b>',
    itemsLines,
    '',
    `<b>Taomlar jami:</b> ${formatUzs(order.subtotal_uzs)}`,
    `<b>Buyurtma turi:</b> ${deliveryType}${addressLine}`,
    `<b>Kerakli vaqt:</b> ${escapeHtml(requestedTime)}`,
    `<b>Izoh:</b> ${order.customer_note ? escapeHtml(order.customer_note) : 'Yöq'}`,
    `<b>Holati:</b> ${escapeHtml(ORDER_STATUS_LABELS[order.status] || order.status)}`,
  ].join('\n');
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
  const replyMarkup = {
    inline_keyboard: [
      [
        { text: 'Tasdiqlaş', callback_data: `order_status:${order.id}:confirmed` },
        { text: 'Tayyorlanmoqda', callback_data: `order_status:${order.id}:preparing` },
      ],
      [
        { text: 'Tayyor', callback_data: `order_status:${order.id}:ready` },
        { text: 'Yakunlaş', callback_data: `order_status:${order.id}:completed` },
      ],
      [{ text: 'Bekor qiliş', callback_data: `order_status:${order.id}:cancelled` }],
    ],
  };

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
