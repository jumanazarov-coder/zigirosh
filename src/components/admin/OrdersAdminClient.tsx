'use client';

import React, { useMemo, useState } from 'react';
import { Phone } from 'lucide-react';
import type { CeremonyInquiry, Order, OrderStatus } from '@/types/database';
import { formatPhoneHref, formatUzs, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/format';

type OrderTypeTab = 'all' | 'regular' | 'ceremony';

const STATUS_FILTERS: Array<{ key: 'all' | OrderStatus; label: string }> = [
  { key: 'all', label: 'Barçasi' },
  { key: 'new', label: 'Yangi' },
  { key: 'confirmed', label: 'Tasdiqlangan' },
  { key: 'preparing', label: 'Tayyorlanayotgan' },
  { key: 'completed', label: 'Yakunlangan' },
  { key: 'cancelled', label: 'Bekor qilingan' },
];

export function OrdersAdminClient({
  initialOrders,
  initialCeremonies,
}: {
  initialOrders: Order[];
  initialCeremonies: CeremonyInquiry[];
}) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [ceremonies, setCeremonies] = useState<CeremonyInquiry[]>(initialCeremonies);
  const [typeTab, setTypeTab] = useState<OrderTypeTab>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 2500);
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleOrderStatus = async (
    orderId: string,
    status: OrderStatus,
    subtotalUzs: number
  ) => {
    const prevOrder = orders.find((o) => o.id === orderId);
    if (!prevOrder || prevOrder.status === status) return;

    const isPaid = status === 'completed' ? true : undefined;
    const collectedAmountUzs = status === 'completed' ? subtotalUzs : undefined;

    // Optimistic UI update (0ms feedback)
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              is_paid: isPaid ?? o.is_paid,
              collected_amount_uzs: collectedAmountUzs ?? o.collected_amount_uzs,
            }
          : o
      )
    );
    showToast('Buyurtma holati yangilandi.');

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, isPaid, collectedAmountUzs }),
      });
      if (!res.ok) {
        throw new Error('Failed');
      }
    } catch {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? prevOrder : o)));
      showToast('Xatolik: holat saqlanmadi, qayta urining.');
    }
  };

  const handleCeremonyStatus = async (id: string, status: CeremonyInquiry['status']) => {
    const prevCer = ceremonies.find((c) => c.id === id);
    if (!prevCer || prevCer.status === status) return;

    setCeremonies((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    showToast('Marosim sörovi holati yangilandi.');

    try {
      const res = await fetch('/api/admin/ceremonies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        throw new Error('Failed');
      }
    } catch {
      setCeremonies((prev) => prev.map((c) => (c.id === id ? prevCer : c)));
      showToast('Xatolik: holat saqlanmadi.');
    }
  };

  return (
    <div className="space-y-5">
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

      {/* Primary Type Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1">
        {(
          [
            { key: 'all', label: 'Barçasi' },
            { key: 'regular', label: `Oddiy buyurtmalar (${orders.length})` },
            { key: 'ceremony', label: `Marosim sörovlari (${ceremonies.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTypeTab(t.key)}
            className={`min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              typeTab === t.key
                ? 'bg-[#D4A017] text-[#0B0A09]'
                : 'border border-[#D4A017]/25 bg-[#161311] text-[#D5C6B1] hover:text-[#FAF6F0]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Regular Orders Section */}
      {(typeTab === 'all' || typeTab === 'regular') && (
        <section className="space-y-4">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1">
            {STATUS_FILTERS.map((sf) => (
              <button
                key={sf.key}
                type="button"
                onClick={() => setStatusFilter(sf.key)}
                className={`min-h-[40px] shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold ${
                  statusFilter === sf.key
                    ? 'border-[#D4A017] bg-[#D4A017]/15 text-[#F5C144]'
                    : 'border-[#D4A017]/20 bg-[#161311] text-[#D5C6B1]'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-8 text-center text-sm text-[#D5C6B1]">
              Hozirça buyurtmalar mavjud emas.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-4 sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#F5C144]">{o.order_ref}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${
                            ORDER_STATUS_COLORS[o.status]
                          }`}
                        >
                          {o.status === 'new' && (
                            <span className="h-2 w-2 animate-pulse rounded-full bg-[#F5C144]" />
                          )}
                          <span>{ORDER_STATUS_LABELS[o.status]}</span>
                        </span>
                      </div>
                      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm font-semibold text-[#FAF6F0]">
                        <span>{o.customer_name}</span>
                        <span className="text-[#D5C6B1]">•</span>
                        <a
                          href={formatPhoneHref(o.customer_phone)}
                          className="inline-flex items-center gap-1 text-[#F5C144] hover:underline"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{o.customer_phone}</span>
                        </a>
                      </p>
                      <p className="text-xs text-[#D5C6B1]">
                        {o.delivery_method === 'delivery'
                          ? `Yetkazib beriş: ${o.delivery_address || ''}`
                          : 'Özim olib ketaman'}
                      </p>
                    </div>
                    <div className="md:text-right">
                      <p className="text-lg font-extrabold text-[#F5C144]">
                        {formatUzs(o.subtotal_uzs)}
                      </p>
                      <p className="text-xs text-[#D5C6B1]">
                        {new Date(o.created_at).toLocaleString('uz-UZ')}
                      </p>
                    </div>
                  </div>

                  {o.items && o.items.length > 0 && (
                    <ul className="mt-3 space-y-1 border-t border-[#D4A017]/15 pt-3 text-xs text-[#D5C6B1]">
                      {o.items.map((it) => (
                        <li key={it.id}>
                          • {it.product_name_snapshot}
                          {it.variant_label_snapshot ? ` (${it.variant_label_snapshot})` : ''} ×{' '}
                          {it.quantity} — {formatUzs(it.line_total_uzs)}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(
                      [
                        { status: 'confirmed' as OrderStatus, label: 'Tasdiqlaş' },
                        { status: 'preparing' as OrderStatus, label: 'Tayyorlanmoqda' },
                        { status: 'completed' as OrderStatus, label: 'Yakunlaş' },
                        { status: 'cancelled' as OrderStatus, label: 'Bekor qiliş' },
                      ]
                    ).map((btn) => (
                      <button
                        key={btn.status}
                        type="button"
                        onClick={() => handleOrderStatus(o.id, btn.status, o.subtotal_uzs)}
                        className={`min-h-[44px] rounded-full border px-4 py-1.5 text-xs font-bold transition-transform active:scale-[0.97] ${
                          o.status === btn.status
                            ? 'border-[#D4A017] bg-[#D4A017] text-[#0B0A09]'
                            : 'border-[#D4A017]/25 bg-[#0B0A09] text-[#D5C6B1] hover:border-[#D4A017] hover:text-[#FAF6F0]'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Ceremony Inquiries Section */}
      {(typeTab === 'all' || typeTab === 'ceremony') && (
        <section className="space-y-3 pt-2">
          <h3 className="font-display-serif text-lg font-bold text-[#FAF6F0]">
            Marosim sörovlari
          </h3>
          {ceremonies.length === 0 ? (
            <div className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-8 text-center text-sm text-[#D5C6B1]">
              Hozirça marosim sörovlari yöq.
            </div>
          ) : (
            <div className="space-y-3">
              {ceremonies.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-bold text-[#FAF6F0]">
                      {c.customer_name} • {c.customer_phone}
                    </p>
                    <p className="text-xs text-[#D5C6B1]">
                      Sana: {c.event_date} • Mehmonlar: {c.guest_count} kishi
                    </p>
                    {c.note && <p className="mt-1.5 text-xs text-[#F5C144]">Izoh: {c.note}</p>}
                  </div>
                  <select
                    value={c.status}
                    onChange={(e) =>
                      handleCeremonyStatus(c.id, e.target.value as CeremonyInquiry['status'])
                    }
                    className="min-h-[44px] rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-xs font-semibold text-[#FAF6F0]"
                  >
                    <option value="new">Yangi</option>
                    <option value="contacted">Boğlanildi</option>
                    <option value="confirmed">Tasdiqlandi</option>
                    <option value="archived">Arxivlandi</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
