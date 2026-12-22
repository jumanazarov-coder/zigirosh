import { NextRequest, NextResponse } from 'next/server';
import type { OrderStatus } from '@/types/database';
import { requireAdmin } from '@/lib/auth';
import { updateOrderStatusAdmin, writeAuditLog } from '@/lib/db/repository';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(['owner', 'operator']);
    const { id } = await context.params;
    const body = (await req.json()) as {
      status?: OrderStatus;
      adminNote?: string;
      isPaid?: boolean;
      collectedAmountUzs?: number;
    };

    if (!body.status) {
      return NextResponse.json({ error: 'Buyurtma holatini tanlang.' }, { status: 400 });
    }

    const [updated] = await Promise.all([
      updateOrderStatusAdmin({
        orderId: id,
        status: body.status,
        adminNote: body.adminNote,
        isPaid: body.isPaid,
        collectedAmountUzs: body.collectedAmountUzs,
        changedBy: admin.email,
      }),
      writeAuditLog(admin.email, 'update_order_status', 'order', id, {
        status: body.status,
        isPaid: body.isPaid,
        collectedAmountUzs: body.collectedAmountUzs,
      }).catch(() => {}),
    ]);

    if (!updated) {
      return NextResponse.json({ error: 'Buyurtma topilmadi.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, order: updated });
  } catch (err) {
    const code = err instanceof Error && err.message === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: 'Ruxsat berilmagan.' }, { status: code });
  }
}
