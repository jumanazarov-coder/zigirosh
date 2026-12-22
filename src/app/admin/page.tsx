import React from 'react';
import type { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import {
  getAdminDashboardStats,
  getDatabaseStatus,
  listOrdersAdmin,
} from '@/lib/db/repository';
import { isTelegramConfigured } from '@/lib/telegram';
import { AdminShell } from '@/components/admin/AdminShell';
import { DashboardOverviewClient } from '@/components/admin/DashboardOverviewClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Boshqaruv paneli | Urganch Zig‘ir Oshi Markazi',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  const dbStatus = getDatabaseStatus();
  const telegramConfigured = isTelegramConfigured();

  const [stats, orders] = session
    ? await Promise.all([getAdminDashboardStats(), listOrdersAdmin()])
    : [null, []];

  return (
    <AdminShell
      initialAdmin={
        session
          ? { email: session.email, fullName: session.fullName, roleId: session.roleId }
          : null
      }
      dbStatus={session ? dbStatus : undefined}
      telegramConfigured={session ? telegramConfigured : undefined}
      title="Boshqaruv paneli"
    >
      {stats && <DashboardOverviewClient stats={stats} orders={orders} />}
    </AdminShell>
  );
}
