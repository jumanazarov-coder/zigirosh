import React from 'react';
import type { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import {
  getDatabaseStatus,
  listAllProductsAdmin,
  listCategoriesAdmin,
} from '@/lib/db/repository';
import { isTelegramConfigured } from '@/lib/telegram';
import { AdminShell } from '@/components/admin/AdminShell';
import { ProductsAdminClient } from '@/components/admin/ProductsAdminClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Taomlar | Boshqaruv paneli',
  robots: { index: false, follow: false },
};

export default async function AdminProductsPage() {
  const session = await getAdminSession();
  const dbStatus = getDatabaseStatus();
  const telegramConfigured = isTelegramConfigured();

  const [products, categories] = session
    ? await Promise.all([listAllProductsAdmin(), listCategoriesAdmin()])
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
      title="Taomlar"
    >
      <ProductsAdminClient initialProducts={products} initialCategories={categories} />
    </AdminShell>
  );
}
