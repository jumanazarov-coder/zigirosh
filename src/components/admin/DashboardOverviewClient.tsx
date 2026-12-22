'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Download } from 'lucide-react';
import type { Order } from '@/types/database';
import { formatUzs, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/format';

interface DashboardStats {
  todayOrders: number;
  newOrders: number;
  confirmedOrders: number;
  preparingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  todayCollectedRevenue: number;
  weeklyCollectedRevenue: number;
  monthlyCollectedRevenue: number;
  completedOrderValueSum: number;
  averageOrderValue: number;
  topProducts: Array<{ name: string; qty: number }>;
  totalOrdersCount: number;
}

export function DashboardOverviewClient({
  stats,
  orders,
}: {
  stats: DashboardStats;
  orders: Order[];
}) {
  const [toast, setToast] = useState<string | null>(null);
  // Build 14-day chart data in Asia/Tashkent
  const chartDays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' });
    const dayCounts = new Map<string, { orders: number; revenue: number }>();
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      const key = fmt.format(new Date(o.created_at));
      const cur = dayCounts.get(key) || { orders: 0, revenue: 0 };
      cur.orders += 1;
      cur.revenue += o.subtotal_uzs;
      dayCounts.set(key, cur);
    }

    const days: Array<{ key: string; label: string; orders: number; revenue: number }> = [];
    const now = Date.now();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const key = fmt.format(d);
      const label = key.slice(5); // MM-DD
      const entry = dayCounts.get(key) || { orders: 0, revenue: 0 };
      days.push({ key, label, orders: entry.orders, revenue: entry.revenue });
    }
    return days;
  }, [orders]);

  const maxChartOrders = Math.max(1, ...chartDays.map((d) => d.orders));

  const handleDownloadCsv = () => {
    const headers = [
      'Buyurtma raqami',
      'Mijoz',
      'Telefon',
      'Usul',
      'Manzil',
      'Summa (UZS)',
      'Holat',
      'Sana',
    ];
    const rows = orders.map((o) => [
      o.order_ref,
      `"${(o.customer_name || '').replace(/"/g, '""')}"`,
      `"${(o.customer_phone || '').replace(/"/g, '""')}"`,
      o.delivery_method === 'delivery' ? 'Yetkazib berish' : 'Olib ketish',
      `"${(o.delivery_address || '').replace(/"/g, '""')}"`,
      String(o.subtotal_uzs),
      ORDER_STATUS_LABELS[o.status],
      o.created_at,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zigir-buyurtmalar-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast('Buyurtmalar CSV fayli yuklab olindi.');
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-full border border-[#D4A017]/60 bg-[#161311] px-5 py-3 text-xs font-bold text-[#F5C144] shadow-2xl"
        >
          <span className="h-2 w-2 rounded-full bg-[#D4A017]" />
          <span>{toast}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display-serif text-2xl font-bold text-[#FAF6F0]">
            Boshqaruv paneli
          </h2>
          <p className="text-xs text-[#D5C6B1]">Bugungi ko‘rsatkichlar va umumiy statistika</p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D4A017] px-5 py-2.5 text-sm font-bold text-[#0B0A09] hover:bg-[#F5C144]"
        >
          <Download className="h-4 w-4" />
          <span>CSV yuklab olish</span>
        </button>
      </div>

      {/* 6 Status Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Bugungi buyurtmalar', val: stats.todayOrders },
          { label: 'Yangi', val: stats.newOrders },
          { label: 'Tasdiqlangan', val: stats.confirmedOrders },
          { label: 'Tayyorlanayotgan', val: stats.preparingOrders },
          { label: 'Yakunlangan', val: stats.completedOrders },
          { label: 'Bekor qilingan', val: stats.cancelledOrders },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-4"
          >
            <p className="text-xs text-[#D5C6B1]">{c.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-[#F5C144]">{c.val}</p>
          </div>
        ))}
      </div>

      {/* Revenue Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5">
          <p className="text-xs text-[#D5C6B1]">Bugungi tushum</p>
          <p className="mt-2 text-2xl font-extrabold text-[#FAF6F0]">
            {formatUzs(stats.todayCollectedRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5">
          <p className="text-xs text-[#D5C6B1]">Haftalik tushum</p>
          <p className="mt-2 text-2xl font-extrabold text-[#FAF6F0]">
            {formatUzs(stats.weeklyCollectedRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5">
          <p className="text-xs text-[#D5C6B1]">Oylik tushum</p>
          <p className="mt-2 text-2xl font-extrabold text-[#FAF6F0]">
            {formatUzs(stats.monthlyCollectedRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5">
          <p className="text-xs text-[#D5C6B1]">O‘rtacha buyurtma summasi</p>
          <p className="mt-2 text-2xl font-extrabold text-[#F5C144]">
            {formatUzs(stats.averageOrderValue)}
          </p>
        </div>
      </div>

      {/* 14-day Chart & Top Dishes */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-5 lg:col-span-7">
          <h3 className="font-display-serif text-lg font-bold text-[#FAF6F0]">
            Oxirgi 14 kunlik buyurtmalar
          </h3>
          <div className="mt-5 flex h-44 items-end gap-1.5 sm:gap-2">
            {chartDays.map((d) => {
              const pct = Math.max(6, Math.round((d.orders / maxChartOrders) * 100));
              return (
                <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[#F5C144]">
                    {d.orders > 0 ? d.orders : ''}
                  </span>
                  <div className="flex h-32 w-full items-end rounded-md bg-[#0B0A09]/60 p-0.5">
                    <div
                      style={{ height: `${d.orders > 0 ? pct : 4}%` }}
                      title={`${d.label}: ${d.orders} ta (${formatUzs(d.revenue)})`}
                      className={`w-full rounded-sm transition-all ${
                        d.orders > 0 ? 'bg-[#D4A017]' : 'bg-[#D4A017]/15'
                      }`}
                    />
                  </div>
                  <span className="hidden text-[10px] text-[#D5C6B1] sm:block">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-5 lg:col-span-5">
          <h3 className="font-display-serif text-lg font-bold text-[#FAF6F0]">
            Eng ko‘p buyurtma qilingan taomlar
          </h3>
          {stats.topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-[#D5C6B1]">Hozircha buyurtmalar mavjud emas.</p>
          ) : (
            <ul className="mt-4 space-y-2.5 text-sm">
              {stats.topProducts.map((tp) => (
                <li
                  key={tp.name}
                  className="flex items-center justify-between border-b border-[#D4A017]/15 pb-2"
                >
                  <span className="text-[#FAF6F0]">{tp.name}</span>
                  <span className="font-bold text-[#F5C144]">{tp.qty} ta</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display-serif text-lg font-bold text-[#FAF6F0]">
            So‘nggi buyurtmalar
          </h3>
          <Link
            href="/admin/buyurtmalar"
            prefetch={true}
            className="text-xs font-semibold text-[#D4A017] hover:underline"
          >
            Barchasini ko‘rish →
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-[#D5C6B1]">Hozircha buyurtmalar mavjud emas.</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {orders.slice(0, 6).map((o) => (
              <div
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4A017]/15 bg-[#0B0A09] p-3.5 text-sm"
              >
                <div>
                  <span className="font-bold text-[#F5C144]">{o.order_ref}</span>
                  <span className="mx-2 text-[#D5C6B1]">•</span>
                  <span className="text-[#FAF6F0]">{o.customer_name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      ORDER_STATUS_COLORS[o.status]
                    }`}
                  >
                    {ORDER_STATUS_LABELS[o.status]}
                  </span>
                  <span className="font-bold text-[#FAF6F0]">{formatUzs(o.subtotal_uzs)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
