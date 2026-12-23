'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { BusinessSettings } from '@/types/database';
import {
  formatPhoneHref,
  formatUzbekPhoneInput,
  formatUzs,
  normalizeUzbekPhone,
} from '@/lib/format';
import { trackEvent } from '@/lib/analytics';
import { useCart } from './CartContext';

interface CartDrawerProps {
  settings: BusinessSettings;
}

export function CartDrawer({ settings }: CartDrawerProps) {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    subtotalUzs,
    priceNotice,
    dismissPriceNotice,
  } = useCart();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');
  const [orderResult, setOrderResult] = useState<{
    orderRef: string;
    trackingToken: string;
    subtotalUzs: number;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('zigir_checkout_profile_v1');
      if (raw) {
        const saved = JSON.parse(raw) as {
          name?: string;
          phone?: string;
          method?: 'delivery' | 'pickup';
          address?: string;
        };
        if (saved.name) setCustomerName(saved.name);
        if (saved.phone) setCustomerPhone(formatUzbekPhoneInput(saved.phone));
        if (saved.method === 'pickup' || saved.method === 'delivery') setDeliveryMethod(saved.method);
        if (saved.address) setDeliveryAddress(saved.address);
      }
    } catch {
      // ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (isOpen && step === 'checkout' && !idempotencyKey) {
      setIdempotencyKey(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
    }
  }, [isOpen, step, idempotencyKey]);

  if (!isOpen) return null;

  const isPhoneValid = Boolean(normalizeUzbekPhone(customerPhone));

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    if (customerName.trim().length < 2) {
      setErrorMsg('Ismingizni kiriting.');
      return;
    }
    if (!normalizeUzbekPhone(customerPhone)) {
      setErrorMsg('Telefon raqamingizni töliq kiriting (+998 XX XXX XX XX).');
      return;
    }
    if (deliveryMethod === 'delivery' && deliveryAddress.trim().length < 4) {
      setErrorMsg('Yetkazib beriş manzilini kiriting.');
      return;
    }
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey,
          customerName,
          customerPhone,
          deliveryMethod,
          deliveryAddress: deliveryMethod === 'delivery' ? deliveryAddress : null,
          requestedTimeType: 'asap',
          items: items.map((it) => ({
            productId: it.productId,
            variantId: it.variantId,
            quantity: it.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        orderRef?: string;
        trackingToken?: string;
        subtotalUzs?: number;
      };

      if (!res.ok || !data.ok || !data.trackingToken) {
        setErrorMsg(
          data.error ||
            'Buyurtmani yuborib bölmadi. Qayta urinib köring yoki bizga qönğiroq qiling.'
        );
        setSubmitting(false);
        return;
      }

      try {
        localStorage.setItem(
          'zigir_checkout_profile_v1',
          JSON.stringify({
            name: customerName.trim(),
            phone: customerPhone,
            method: deliveryMethod,
            address: deliveryAddress.trim(),
          })
        );
      } catch {
        // ignore storage quota
      }
      trackEvent('order_submitted', { subtotal: data.subtotalUzs || subtotalUzs });
      setOrderResult({
        orderRef: data.orderRef || '',
        trackingToken: data.trackingToken,
        subtotalUzs: data.subtotalUzs || subtotalUzs,
      });
      clearCart();
      setIdempotencyKey('');
      setStep('success');
    } catch {
      setErrorMsg('Internet aloqasini tekşiring va qayta urinib köring.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    if (step === 'success') setStep('cart');
    setErrorMsg(null);
    closeCart();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Savatingiz"
      className="fixed inset-0 z-[60] flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={resetAndClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-[#D4A017]/30 bg-[#161311] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4A017]/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#D4A017]" aria-hidden="true" />
            <h2 className="font-display-serif text-xl font-bold text-[#FAF6F0]">
              {step === 'checkout'
                ? 'Buyurtmangizni rasmiylaştiring'
                : step === 'success'
                  ? 'Buyurtmangiz qabul qilindi!'
                  : 'Savatingiz'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Savatni yopiş"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D4A017]/30 text-[#D5C6B1] hover:text-[#FAF6F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Price sync notice */}
        {priceNotice && (
          <div className="flex items-center justify-between gap-2 bg-[#D4A017]/15 px-5 py-2.5 text-xs text-[#F5C144]">
            <span>{priceNotice}</span>
            <button type="button" onClick={dismissPriceNotice} className="underline">
              Yopiş
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'success' && orderResult ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <p className="mt-4 rounded-full border border-[#D4A017]/40 bg-[#0B0A09] px-4 py-1 text-sm font-extrabold text-[#F5C144]">
                #{orderResult.orderRef}
              </p>
              <h3 className="mt-3 font-display-serif text-2xl font-bold text-[#FAF6F0]">
                Buyurtmangiz qabul qilindi!
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#D5C6B1]">
                Taomingiz yangi qozonda 40 daqiqada tayyorlanadi.
              </p>

              <div className="mt-6 w-full rounded-2xl border border-[#D4A017]/25 bg-[#0B0A09] p-4 text-left text-sm">
                <div className="flex justify-between">
                  <span className="text-[#D5C6B1]">Buyurtma raqami:</span>
                  <span className="font-bold text-[#F5C144]">#{orderResult.orderRef}</span>
                </div>
                <div className="mt-2 flex justify-between">
                  <span className="text-[#D5C6B1]">Taomlar jami:</span>
                  <span className="font-bold text-[#FAF6F0]">
                    {formatUzs(orderResult.subtotalUzs)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex w-full flex-col gap-3">
                <a
                  href={formatPhoneHref(settings.delivery_phone)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#D4A017] px-6 py-3 text-sm font-bold text-[#0B0A09] hover:bg-[#F5C144]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Dastavka: {settings.delivery_phone}</span>
                </a>
                <Link
                  href={`/buyurtma/${orderResult.trackingToken}`}
                  onClick={resetAndClose}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#D4A017]/40 px-6 py-3 text-sm font-semibold text-[#F5C144]"
                >
                  Buyurtma holatini kuzatiş
                </Link>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#D4A017]/20 px-6 py-3 text-sm font-semibold text-[#D5C6B1]"
                >
                  Asosiy sahifaga qaytiş
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-12 w-12 text-[#D4A017]/50" aria-hidden="true" />
              <p className="mt-4 text-lg font-semibold text-[#FAF6F0]">
                Savatingiz hozirça böş.
              </p>
              <p className="mt-1 text-sm text-[#D5C6B1]">
                Issiq ziğir oş va milliy palovlardan tanlang.
              </p>
              <a
                href="#taomlar"
                onClick={resetAndClose}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#D4A017] px-6 py-2.5 text-sm font-bold text-[#0B0A09] hover:bg-[#F5C144]"
              >
                Taomlarni köriş
              </a>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-3.5">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 rounded-2xl border border-[#D4A017]/25 bg-[#0B0A09] p-3.5"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#19140F]">
                    <img
                      src={item.imageUrl || '/images/zigir-osh.webp'}
                      alt={item.nameUz}
                      loading="eager"
                      decoding="async"
                      onError={(e) => {
                        const t = e.currentTarget;
                        if (!t.dataset.fallback) {
                          t.dataset.fallback = '1';
                          t.src = '/images/zigir-osh.webp';
                        }
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display-serif text-base font-bold text-[#FAF6F0]">
                          {item.nameUz}
                        </h3>
                        <p className="text-xs text-[#D5C6B1]">
                          {item.variantLabelUz ? `${item.variantLabelUz} • ` : ''}
                          {formatUzs(item.unitPriceUzs)} / {item.unitUz}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`${item.nameUz} ni olib taşlaş`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#D5C6B1]/70 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Kamaytiriş"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A017]/40 bg-[#161311] text-[#FAF6F0]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-sm font-bold text-[#FAF6F0]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Köpaytiriş"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A017]/40 bg-[#161311] text-[#FAF6F0]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[#F5C144]">
                        {formatUzs(item.unitPriceUzs * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/50 p-3.5 text-sm text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label htmlFor="chk-name" className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                  1. Ismingiz *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masalan: Jasur"
                  className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-4 text-sm text-[#FAF6F0] focus:border-[#D4A017] focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="chk-phone" className="block text-xs font-semibold text-[#D5C6B1]">
                    2. Telefon raqamingiz *
                  </label>
                  {isPhoneValid && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Raqam tasdiqlandi
                    </span>
                  )}
                </div>
                <input
                  id="chk-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={20}
                  required
                  value={customerPhone}
                  onChange={(e) => {
                    const next = formatUzbekPhoneInput(e.target.value, customerPhone);
                    setCustomerPhone(next);
                    if (errorMsg && normalizeUzbekPhone(next)) {
                      setErrorMsg(null);
                    }
                  }}
                  placeholder="+998 99 888 66 55"
                  className={`min-h-[44px] w-full rounded-xl border bg-[#0B0A09] px-4 text-sm tracking-wide text-[#FAF6F0] focus:outline-none ${
                    isPhoneValid
                      ? 'border-emerald-500/60 focus:border-emerald-400'
                      : 'border-[#D4A017]/30 focus:border-[#D4A017]'
                  }`}
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                  3. Oliş turi *
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('delivery')}
                    className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold transition-colors sm:text-sm ${
                      deliveryMethod === 'delivery'
                        ? 'border-[#D4A017] bg-[#D4A017]/15 text-[#F5C144]'
                        : 'border-[#D4A017]/25 bg-[#0B0A09] text-[#D5C6B1]'
                    }`}
                  >
                    Dastavka (Urganç böylab)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold transition-colors sm:text-sm ${
                      deliveryMethod === 'pickup'
                        ? 'border-[#D4A017] bg-[#D4A017]/15 text-[#F5C144]'
                        : 'border-[#D4A017]/25 bg-[#0B0A09] text-[#D5C6B1]'
                    }`}
                  >
                    Özim olib ketaman
                  </button>
                </div>
              </div>

              {deliveryMethod === 'delivery' && (
                <div>
                  <label
                    htmlFor="chk-address"
                    className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]"
                  >
                    Manzil *
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Urganç şahri, köça va uy raqami"
                    className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-4 text-sm text-[#FAF6F0] focus:border-[#D4A017] focus:outline-none"
                  />
                  <p className="mt-2 text-xs text-[#D5C6B1]">{settings.delivery_rules_uz}</p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setStep('cart')}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4A017]/30 bg-[#0B0A09]/70 px-5 py-2.5 text-sm font-semibold text-[#D5C6B1] transition-colors hover:border-[#D4A017] hover:text-[#F5C144]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Savatga qaytiş</span>
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && step !== 'success' && (
          <div className="border-t border-[#D4A017]/25 bg-[#0B0A09] p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-[#D5C6B1]">Taomlar jami</span>
              <span className="text-2xl font-extrabold text-[#F5C144]">
                {formatUzs(subtotalUzs)}
              </span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => {
                  trackEvent('begin_checkout', { subtotal: subtotalUzs });
                  setStep('checkout');
                }}
                className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#D4A017] px-6 py-3.5 text-base font-bold text-[#0B0A09] transition-colors hover:bg-[#F5C144]"
              >
                Buyurtmani rasmiylaştiriş
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#D4A017] px-6 py-3.5 text-base font-bold text-[#0B0A09] transition-all hover:bg-[#F5C144] active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Buyurtmangiz yuborilmoqda...</span>
                  </>
                ) : (
                  <span>Buyurtmani yuboriş</span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
