import type { Order } from '@/types/database';
import { formatUzs, ORDER_STATUS_LABELS } from '@/lib/format';
import { updateNotificationJobStatus } from '@/lib/db/repository';

function getTelegramCredentials(): { token: string; chatId: string } {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_ADMIN_CHAT_ID || '').trim();
  return { token, chatId };
}

export function isTelegramConfigured(): boolean {
  const { token, chatId } = getTelegramCredentials();
  return Boolean(token && chatId);
}

export function formatTelegramOrderMessage(order: Order): string {
  const itemsLines = (order.items || [])
    .map(
      (it) =>
        `• ${it.product_name_snapshot}${it.variant_label_snapshot ? ` (${it.variant_label_snapshot})` : ''} × ${it.quantity} ${it.unit_snapshot} — ${formatUzs(it.line_total_uzs)}`
    )
    .join('\n');

  const deliveryType = order.delivery_method === 'delivery' ? 'Yetkazib beriş' : 'Özim olib ketaman';
  const addressLine =
    order.delivery_method === 'delivery'
      ? `\nManzil: ${order.delivery_address || 'Körsatilmagan'}${order.landmark ? ` (Möljal: ${order.landmark})` : ''}`
      : '';
  const requestedTime =
    order.requested_time_type === 'scheduled' && order.requested_time_value
      ? order.requested_time_value
      : 'Imkon qadar tezroq';

  return [
    '<b>YANGI BUYURTMA</b>',
    '',
    `<b>Buyurtma raqami:</b> ${order.order_ref}`,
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
    `<b>Holati:</b> ${ORDER_STATUS_LABELS[order.status]}`,
  ].join('\n');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function dispatchTelegramOrderNotification(order: Order): Promise<void> {
  const { token, chatId } = getTelegramCredentials();

  if (!token || !chatId) {
    console.warn(
      '[Telegram] Notification skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured.'
    );
    await updateNotificationJobStatus(order.id, 'skipped', 'Telegram credentials not configured').catch(() => {});
    return;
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
        await updateNotificationJobStatus(
          order.id,
          'sent',
          undefined,
          String(json.result?.message_id || '')
        ).catch((err) => {
          console.error('[Telegram] Failed to mark notification job sent:', err);
        });
        return;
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

  await updateNotificationJobStatus(order.id, 'failed', lastError).catch(() => {});
}
