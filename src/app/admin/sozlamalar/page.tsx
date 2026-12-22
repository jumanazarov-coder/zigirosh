import React from 'react';
import type { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import { getAdminSettingsData, getDatabaseStatus } from '@/lib/db/repository';
import { isTelegramConfigured } from '@/lib/telegram';
import { AdminShell } from '@/components/admin/AdminShell';
import { SettingsAdminClient } from '@/components/admin/SettingsAdminClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sozlamalar | Boşqaruv paneli',
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  const dbStatus = getDatabaseStatus();
  const telegramConfigured = isTelegramConfigured();
  const settingsData = session ? await getAdminSettingsData() : null;

  const currentAdmin = session
    ? { email: session.email, fullName: session.fullName, roleId: session.roleId }
    : null;

  return (
    <AdminShell
      initialAdmin={currentAdmin}
      dbStatus={session ? dbStatus : undefined}
      telegramConfigured={session ? telegramConfigured : undefined}
      title="Sozlamalar"
    >
      {settingsData && (
        <SettingsAdminClient
          initialSettings={settingsData.settings}
          deliveryZones={settingsData.deliveryZones}
          currentAdmin={currentAdmin}
        />
      )}
    </AdminShell>
  );
}
