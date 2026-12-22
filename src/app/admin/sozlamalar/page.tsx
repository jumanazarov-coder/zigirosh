import React from 'react';
import type { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import { getDatabaseStatus, getPublicSiteData } from '@/lib/db/repository';
import { isTelegramConfigured } from '@/lib/telegram';
import { AdminShell } from '@/components/admin/AdminShell';
import { SettingsAdminClient } from '@/components/admin/SettingsAdminClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sozlamalar | Boshqaruv paneli',
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  const dbStatus = getDatabaseStatus();
  const telegramConfigured = isTelegramConfigured();
  const siteData = await getPublicSiteData();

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
      <SettingsAdminClient
        initialSettings={siteData.settings}
        deliveryZones={siteData.deliveryZones}
        currentAdmin={currentAdmin}
      />
    </AdminShell>
  );
}
