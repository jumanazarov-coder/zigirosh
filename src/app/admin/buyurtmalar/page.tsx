import React from 'react';
import type { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import {
  getDatabaseStatus,
  listCeremoniesAdmin,
  listOrdersAdmin,
} from '@/lib/db/repository';
import { isTelegramConfigured } from '@/lib/telegram';
import { AdminShell } from '@/components/admin/AdminShell';
import { OrdersAdminClient } from '@/components/admin/OrdersAdminClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Buyurtmalar | Boshqaruv paneli',
  robots: { index: false, follow: false },
};

export default async function AdminOrdersPage() {
  const session = await getAdminSession();
  const dbStatus = getDatabaseStatus();
  const telegramConfigured = isTelegramConfigured();

  const [orders, ceremonies] = session
    ? await Promise.all([listOrdersAdmin(), listCeremoniesAdmin()])
    : [[], []];

  return (
    <AdminShell
      initialAdmin={
        session
          ? { email: session.email, fullName: session.fullName, roleId: session.roleId }
          : null
      }
      dbStatus={session ? dbStatus : undefined}
      telegramConfigured={session ? telegramConfigured : undefined}
      title="Buyurtmalar"
    >
      <OrdersAdminClient initialOrders={orders} initialCeremonies={ceremonies} />
    </AdminShell>
  );
}
