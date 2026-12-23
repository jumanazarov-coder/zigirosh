import { after, NextRequest, NextResponse } from 'next/server';
import { createOrderAtomic, updateNotificationJobStatus } from '@/lib/db/repository';
import { formatUzbekPhoneDisplay, normalizeUzbekPhone } from '@/lib/format';
import { checkRateLimit } from '@/lib/rate-limit';
import { dispatchTelegramOrderNotification, type TelegramDispatchResult } from '@/lib/telegram';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (!checkRateLimit(`order:${ip}`, 12, 60_000)) {
      return NextResponse.json(
        { error: 'Juda köp sörov yuborildi. Birozdan söng qayta urinib köring.' },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      idempotencyKey?: string;
      customerName?: string;
      customerPhone?: string;
      deliveryMethod?: 'pickup' | 'delivery';
      deliveryAddress?: string;
      landmark?: string;
      requestedTimeType?: 'asap' | 'scheduled';
      requestedTimeValue?: string;
      customerNote?: string;
      items?: Array<{ productId: string; variantId?: string | null; quantity: number }>;
    };

    const customerName = (body.customerName || '').trim();
    if (customerName.length < 2 || customerName.length > 100) {
      return NextResponse.json({ error: 'Ismingizni kiriting.' }, { status: 400 });
    }

    const normalizedPhone = normalizeUzbekPhone(body.customerPhone || '');
    if (!normalizedPhone) {
      return NextResponse.json({ error: 'Telefon raqamingizni töğri kiriting.' }, { status: 400 });
    }

    const deliveryMethod = body.deliveryMethod === 'delivery' ? 'delivery' : 'pickup';
    const deliveryAddress = (body.deliveryAddress || '').trim();
    if (deliveryMethod === 'delivery' && deliveryAddress.length < 4) {
      return NextResponse.json({ error: 'Yetkazib beriş manzilini kiriting.' }, { status: 400 });
    }
    if (deliveryAddress.length > 300) {
      return NextResponse.json({ error: 'Manzil juda uzun.' }, { status: 400 });
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: 'Savatingiz hozirça böş.' }, { status: 400 });
    }

    const { order, isDuplicate } = await createOrderAtomic({
      idempotencyKey: body.idempotencyKey?.slice(0, 80),
      customerName,
      customerPhone: formatUzbekPhoneDisplay(normalizedPhone),
      deliveryMethod,
      deliveryAddress: deliveryMethod === 'delivery' ? deliveryAddress : null,
      landmark: body.landmark?.slice(0, 150) || null,
      requestedTimeType: body.requestedTimeType === 'scheduled' ? 'scheduled' : 'asap',
      requestedTimeValue: body.requestedTimeValue?.slice(0, 50) || null,
      customerNote: body.customerNote?.slice(0, 400) || null,
      items: body.items,
    });

    let telegramDebug: TelegramDispatchResult;
    if (!isDuplicate) {
      // Await Telegram sendMessage before returning NextResponse.json(),
      // and defer DB status logging via after() so customer response returns faster.
      telegramDebug = await dispatchTelegramOrderNotification(order, {
        deferJobUpdate: true,
      }).catch((err) => {
        const msg = err instanceof Error ? err.message : 'Unexpected dispatch error';
        console.error('[POST /api/orders] Telegram dispatch error:', err);
        return {
          ok: false,
          error: msg,
          hasToken: Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim()),
          hasChatId: Boolean(
            (process.env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_ADMIN_CHAT_ID || '').trim()
          ),
        };
      });

      const debugSnap = telegramDebug;
      after(async () => {
        const jobStatus = debugSnap.ok ? 'sent' : debugSnap.skippedReason ? 'skipped' : 'failed';
        await updateNotificationJobStatus(
          order.id,
          jobStatus,
          debugSnap.error || debugSnap.skippedReason,
          debugSnap.messageId
        ).catch(() => {});
      });
    } else {
      telegramDebug = {
        ok: false,
        skippedReason: 'duplicate_order',
        hasToken: Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim()),
        hasChatId: Boolean(
          (process.env.TELEGRAM_CHAT_ID || process.env.TELEGRAM_ADMIN_CHAT_ID || '').trim()
        ),
      };
    }

    return NextResponse.json(
      {
        ok: true,
        isDuplicate,
        orderRef: order.order_ref,
        trackingToken: order.tracking_token,
        subtotalUzs: order.subtotal_uzs,
        telegramDebug,
      },
      { status: isDuplicate ? 200 : 201 }
    );
  } catch (err) {
    console.error('[POST /api/orders] error:', err);
    const msg =
      err instanceof Error && err.message
        ? err.message
        : 'Buyurtmani yuborib bölmadi. Qayta urinib köring yoki bizga qönğiroq qiling.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
