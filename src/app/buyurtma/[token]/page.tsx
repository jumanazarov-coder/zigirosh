import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, CheckCircle2, Clock, PackageCheck, Phone, Truck, XCircle } from 'lucide-react';
import { getOrderTrackingByToken, getPublicSiteData } from '@/lib/db/repository';
import { formatPhoneHref, formatUzs, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/lib/format';
import type { OrderStatus } from '@/types/database';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Buyurtma holati | Urganch Zig‘ir Oshi Markazi',
  robots: { index: false, follow: false },
};

const TIMELINE_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'new', label: 'Yangi buyurtma' },
  { status: 'confirmed', label: 'Tasdiqlandi' },
  { status: 'preparing', label: 'Tayyorlanmoqda' },
  { status: 'ready', label: 'Tayyor' },
  { status: 'delivering', label: 'Yetkazib berilmoqda' },
  { status: 'completed', label: 'Yakunlandi' },
];

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [tracking, siteData] = await Promise.all([
    getOrderTrackingByToken(token),
    getPublicSiteData(),
  ]);

  if (!tracking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0C0B09] px-4 text-center text-[#FFF8ED]">
        <XCircle className="h-12 w-12 text-rose-400" />
        <h1 className="mt-4 font-editorial text-3xl font-bold">Buyurtma topilmadi</h1>
        <p className="mt-2 max-w-md text-sm text-[#D5C6B1]">
          Ushbu kuzatuv havolasi yaroqsiz yoki eskirgan. Savollar bo‘lsa, bizga qo‘ng‘iroq qiling.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-[#0C0B09]"
        >
          Bosh sahifaga qaytish
        </Link>
      </div>
    );
  }

  const currentStepIdx = TIMELINE_STEPS.findIndex((s) => s.status === tracking.status);
  const isCancelled = tracking.status === 'cancelled';

  return (
    <div className="min-h-screen bg-[#0C0B09] px-4 py-10 text-[#FFF8ED] sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#D9A441] hover:text-[#F4C76B]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Bosh sahifaga qaytish</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-[#8C642F]/45 bg-[#19140F] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8C642F]/30 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#D9A441]">
                Buyurtma kuzatuvi
              </p>
              <h1 className="mt-1 font-editorial text-3xl font-bold text-[#FFF8ED]">
                {tracking.order_ref}
              </h1>
            </div>
            <span
              className={`rounded-full border px-4 py-1.5 text-xs font-bold ${
                ORDER_STATUS_COLORS[tracking.status]
              }`}
            >
              {ORDER_STATUS_LABELS[tracking.status]}
            </span>
          </div>

          {/* Visual Timeline */}
          {isCancelled ? (
            <div className="my-6 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
              Ushbu buyurtma bekor qilingan. Tafsilotlar uchun operator bilan bog‘laning.
            </div>
          ) : (
            <div className="my-7 space-y-3">
              {TIMELINE_STEPS.filter((s) =>
                tracking.delivery_method === 'pickup' ? s.status !== 'delivering' : true
              ).map((step, idx, arr) => {
                const stepOrderIdx = TIMELINE_STEPS.findIndex((x) => x.status === step.status);
                const done = currentStepIdx >= stepOrderIdx;
                const active = tracking.status === step.status;

                return (
                  <div key={step.status} className="flex items-center gap-3.5">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                        done
                          ? 'border-[#D9A441] bg-[#D9A441] text-[#0C0B09]'
                          : 'border-[#8C642F]/40 bg-[#0C0B09] text-[#D5C6B1]/50'
                      }`}
                    >
                      {step.status === 'completed' ? (
                        <PackageCheck className="h-4 w-4" />
                      ) : step.status === 'delivering' ? (
                        <Truck className="h-4 w-4" />
                      ) : done ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          active
                            ? 'text-[#F4C76B]'
                            : done
                              ? 'text-[#FFF8ED]'
                              : 'text-[#D5C6B1]/50'
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                    {idx < arr.length - 1 && <span className="sr-only">keyingi bosqich</span>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Items */}
          <div className="rounded-2xl border border-[#8C642F]/35 bg-[#261C14]/70 p-4 sm:p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#D9A441]">
              Buyurtma tarkibi
            </h2>
            <ul className="mt-3 divide-y divide-[#8C642F]/20 text-sm">
              {tracking.items.map((it, idx) => (
                <li key={idx} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="font-semibold text-[#FFF8ED]">
                      {it.product_name_snapshot}
                      {it.variant_label_snapshot ? ` (${it.variant_label_snapshot})` : ''}
                    </p>
                    <p className="text-xs text-[#D5C6B1]">
                      {it.quantity} × {formatUzs(it.unit_price_uzs_snapshot)}
                    </p>
                  </div>
                  <span className="font-bold text-[#F4C76B]">{formatUzs(it.line_total_uzs)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-[#8C642F]/30 pt-3">
              <span className="text-sm text-[#D5C6B1]">Taomlar jami</span>
              <span className="text-lg font-extrabold text-[#F4C76B]">
                {formatUzs(tracking.subtotal_uzs)}
              </span>
            </div>
            {tracking.delivery_method === 'delivery' && (
              <p className="mt-2 text-xs text-[#D5C6B1]">{siteData.settings.delivery_rules_uz}</p>
            )}
          </div>

          {/* Contact */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8C642F]/30 bg-[#0C0B09] p-4">
            <p className="text-xs text-[#D5C6B1]">
              Savollar yoki o‘zgartirishlar uchun operatorimiz bilan bog‘laning:
            </p>
            <a
              href={formatPhoneHref(siteData.settings.primary_phone)}
              className="inline-flex items-center gap-2 rounded-full bg-[#D9A441] px-4 py-2 text-xs font-bold text-[#0C0B09]"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{siteData.settings.primary_phone}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
