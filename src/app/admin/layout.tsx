import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Boshqaruv — Zig‘ir Oshi',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
