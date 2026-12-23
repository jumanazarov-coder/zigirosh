'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Info,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import type { BusinessSettings, Category, Product, ProductVariant } from '@/types/database';
import { formatPhoneHref, formatUzs, IMAGE_SOURCE_LABELS } from '@/lib/format';
import { trackEvent } from '@/lib/analytics';
import { useCart } from './CartContext';

interface MenuSectionProps {
  settings: BusinessSettings;
  categories: Category[];
  products: Product[];
}

export function MenuSection({ settings, categories, products }: MenuSectionProps) {
  const { items: cartItems, addItem, updateQuantity } = useCart();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [modalQty, setModalQty] = useState(1);

  // Family serving calculator state (1 kg = 8 kishilik for Devzira, Chust, Lazer)
  const [guestCountInput, setGuestCountInput] = useState<string>('8');

  const cartMap = useMemo(
    () => new Map(cartItems.map((ci) => [ci.key, ci])),
    [cartItems]
  );

  const signatureZigir = useMemo(
    () => products.find((p) => p.slug === 'zigir-osh') || products[0],
    [products]
  );

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId),
    [categories, selectedCategoryId]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCategoryId !== 'all' && p.category_id !== selectedCategoryId) return false;
        if (!q) return true;
        return (
          p.name_uz.toLowerCase().includes(q) ||
          p.short_description_uz.toLowerCase().includes(q) ||
          p.alternative_names.some((alt) => alt.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const aPriced = a.price_uzs && a.price_uzs > 0 ? 1 : 0;
        const bPriced = b.price_uzs && b.price_uzs > 0 ? 1 : 0;
        if (aPriced !== bPriced) return bPriced - aPriced;
        return a.display_order - b.display_order;
      });
  }, [products, selectedCategoryId, searchQuery]);

  const groupProducts = useMemo(
    () =>
      ['devzira-palov', 'chust-oshi', 'lazer-palov']
        .map((slug) => products.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p)),
    [products]
  );

  const openProductModal = (product: Product) => {
    setActiveProduct(product);
    const defaultVar =
      product.variants?.find((v) => v.is_default) || product.variants?.[0] || null;
    setSelectedVariant(defaultVar);
    setModalQty(1);
    trackEvent('product_view', { product: product.name_uz });
  };

  const handleQuickAdd = (product: Product) => {
    if (!product.is_available) return;
    if (product.variants && product.variants.length > 0) {
      const def = product.variants.find((v) => v.is_default) || product.variants[0];
      if (def.online_order_enabled && def.price_uzs && def.price_uzs > 0) {
        addItem({
          productId: product.id,
          variantId: def.id,
          nameUz: product.name_uz,
          variantLabelUz: def.label_uz,
          unitUz: def.unit_uz,
          unitPriceUzs: def.price_uzs,
          quantity: 1,
          imageUrl: product.image_url,
        });
        return;
      }
      openProductModal(product);
      return;
    }

    if (product.online_order_enabled && product.price_uzs && product.price_uzs > 0) {
      addItem({
        productId: product.id,
        variantId: null,
        nameUz: product.name_uz,
        variantLabelUz: null,
        unitUz: product.measurement_unit_uz,
        unitPriceUzs: product.price_uzs,
        quantity: 1,
        imageUrl: product.image_url,
      });
    } else {
      openProductModal(product);
    }
  };

  const guestCount = Number.parseInt(guestCountInput, 10) || 0;
  const exactKgNeeded = guestCount > 0 ? guestCount / 8 : 0;
  const isExactWholeKg = Number.isInteger(exactKgNeeded) && exactKgNeeded >= 1;

  return (
    <>
      {/* SECTION 14 & 15: COMPLETE INTERACTIVE MENU */}
      <section id="taomlar" className="w-full max-w-full overflow-hidden bg-[#0C0B09] py-16 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="min-w-0">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D9A441]">
                BIZNING MENYU
              </span>
              <h2 className="mt-2 font-editorial text-3xl leading-tight font-bold text-[#FFF8ED] sm:text-5xl">
                Könglingiz qaysi oşni tusayapti?
              </h2>
              <p className="mt-3 max-w-2xl text-base text-[#D5C6B1]">
                Xuşböy ziğir oşidan tortib, Vodiy Çust oşigaça — har biri Xorazm mehri bilan,
                dim mazali tayyorlanadi. Özingizga yoqqan taomni tanlang, qolganini bizga qöyib bering.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D5C6B1]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Taom qidiriş..."
                aria-label="Taom qidiriş"
                className="h-12 w-full rounded-full border border-[#8C642F]/50 bg-[#19140F] pr-4 pl-10 text-sm text-[#FFF8ED] placeholder:text-[#D5C6B1]/60 focus:border-[#D9A441] focus:outline-none"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="Taom kategoriyalari"
            className="no-scrollbar mt-8 flex w-full min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap pb-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategoryId === 'all'}
              onClick={() => {
                setSelectedCategoryId('all');
                trackEvent('category_view', { category: 'Barça taomlar' });
              }}
              className={`min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                selectedCategoryId === 'all'
                  ? 'bg-[#D9A441] text-[#0C0B09]'
                  : 'border border-[#8C642F]/40 bg-[#19140F] text-[#D5C6B1] hover:border-[#D9A441]/70 hover:text-[#FFF8ED]'
              }`}
            >
              Barça taomlar
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategoryId === cat.id}
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  trackEvent('category_view', { category: cat.name_uz });
                }}
                className={`min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                  selectedCategoryId === cat.id
                    ? 'bg-[#D9A441] text-[#0C0B09]'
                    : 'border border-[#8C642F]/40 bg-[#19140F] text-[#D5C6B1] hover:border-[#D9A441]/70 hover:text-[#FFF8ED]'
                }`}
              >
                {cat.name_uz}
              </button>
            ))}
          </div>

          {/* Salad category pricing notice */}
          {(activeCategoryObj?.category_note_uz ||
            selectedCategoryId === 'all' &&
              filteredProducts.some((p) => p.price_type === 'estimated_range')) && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#8C642F]/40 bg-[#19140F] p-4 text-sm text-[#D5C6B1]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A441]" aria-hidden="true" />
              <p>
                Salatlar narxi taxminan 10 000 – 15 000 söm. Aniq narxni buyurtma vaqtida bilib oling.
              </p>
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-[#8C642F]/30 bg-[#19140F] p-10 text-center">
              <p className="text-lg font-semibold text-[#FFF8ED]">Bunday taom topilmadi.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategoryId('all');
                }}
                className="mt-4 rounded-full border border-[#D9A441]/60 px-5 py-2.5 text-sm font-semibold text-[#F4C76B] hover:bg-[#D9A441]/10"
              >
                Barça taomlarni köriş
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, idx) => {
                const isOnline =
                  product.is_available &&
                  ((product.online_order_enabled && Boolean(product.price_uzs)) ||
                    Boolean(product.variants?.some((v) => v.online_order_enabled && v.price_uzs)));

                const phoneCtaLabel =
                  product.slug === 'toy-oshi'
                    ? 'Maslahat oliş'
                    : product.price_type === 'on_request' && product.slug !== 'achchiq-osh'
                      ? 'Narxini biliş'
                      : 'Buyurtma beriş';

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-[#8C642F]/35 bg-[#261C14]/80 transition-colors hover:border-[#D9A441]/60"
                  >
                    <button
                      type="button"
                      onClick={() => openProductModal(product)}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#19140F] text-left"
                    >
                      <img
                        src={product.image_url || '/images/zigir-osh.webp'}
                        alt={product.name_uz}
                        loading={idx < 6 ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.dataset.fallback) {
                            target.dataset.fallback = '1';
                            target.src = '/images/zigir-osh.webp';
                          }
                        }}
                        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0C0B09]/65 via-transparent to-transparent" />
                      {product.promo_badge_uz && (
                        <span className="absolute top-3 left-3 rounded-full border border-[#F4C76B]/40 bg-[#0C0B09]/90 px-3 py-1 text-xs font-bold text-[#F4C76B]">
                          {product.promo_badge_uz}
                        </span>
                      )}
                      {!product.is_available && (
                        <span className="absolute top-3 right-3 rounded-full bg-rose-950/90 px-3 py-1 text-xs font-semibold text-rose-200">
                          Hozirça mavjud emas
                        </span>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openProductModal(product)}
                          className="text-left"
                        >
                          <h3 className="font-display-serif text-xl font-bold text-[#FFF8ED] transition-colors group-hover:text-[#F4C76B]">
                            {product.name_uz}
                          </h3>
                        </button>
                      </div>

                      {product.alternative_names.length > 0 && (
                        <p className="mt-0.5 text-xs text-[#D9A441]">
                          ({product.alternative_names.join(', ')})
                        </p>
                      )}

                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#D5C6B1]">
                        {product.short_description_uz}
                      </p>

                      <div className="mt-auto pt-5">
                        <div className="flex items-baseline justify-between gap-2 border-t border-[#8C642F]/25 pt-4">
                          <div>
                            <p className="text-xl font-extrabold text-[#F4C76B] sm:text-2xl">
                              {product.price_uzs && product.price_uzs > 0
                                ? formatUzs(product.price_uzs)
                                : product.price_display_uz || 'Buyurtma asosida'}
                            </p>
                            <p className="text-xs text-[#D5C6B1]">
                              {product.measurement_unit_uz}
                              {product.servings_count ? ` • ${product.servings_count} kişilik` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openProductModal(product)}
                            className="text-xs font-semibold text-[#D5C6B1] underline-offset-4 hover:text-[#FFF8ED] hover:underline"
                          >
                            Batafsil
                          </button>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                          {(() => {
                            if (!product.is_available) {
                              return (
                                <span className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#8C642F]/30 bg-[#19140F] text-sm font-medium text-[#D5C6B1]/70">
                                  Bu taom hozirça mavjud emas
                                </span>
                              );
                            }

                            const defaultVariant =
                              product.variants?.find((v) => v.is_default) || product.variants?.[0];
                            const cartKey = `${product.id}:${defaultVariant ? defaultVariant.id : 'base'}`;
                            const inCart = cartMap.get(cartKey);

                            if (isOnline && inCart) {
                              return (
                                <div className="flex min-h-[44px] w-full items-center justify-between rounded-full border border-[#D4A017] bg-[#161311] px-2 text-[#F5C144]">
                                  <button
                                    type="button"
                                    aria-label={`${product.name_uz} sonini kamaytiriş`}
                                    onClick={() => updateQuantity(inCart.key, inCart.quantity - 1)}
                                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#F5C144] transition-colors hover:bg-[#D4A017]/20"
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="text-sm font-extrabold text-[#FAF6F0]">
                                    {inCart.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`${product.name_uz} sonini köpaytiriş`}
                                    onClick={() => updateQuantity(inCart.key, inCart.quantity + 1)}
                                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#F5C144] transition-colors hover:bg-[#D4A017]/20"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                              );
                            }

                            if (isOnline) {
                              return (
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdd(product)}
                                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#D4A017] px-5 py-2.5 text-sm font-bold text-[#0B0A09] transition-all hover:bg-[#F5C144] active:scale-[0.98]"
                                >
                                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                                  <span>
                                    {product.variants && product.variants.length > 0
                                      ? 'Savatga qöşiş'
                                      : 'Savatga qöşiş'}
                                  </span>
                                </button>
                              );
                            }

                            return (
                              <a
                                href={formatPhoneHref(settings.primary_phone)}
                                onClick={() =>
                                  trackEvent('phone_click', {
                                    location: 'menu_card',
                                    product: product.name_uz,
                                  })
                                }
                                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#8C642F]/70 bg-[#19140F] px-5 py-2.5 text-sm font-semibold text-[#FFF8ED] transition-colors hover:border-[#D4A017] hover:text-[#F5C144]"
                              >
                                <Phone className="h-4 w-4 text-[#D4A017]" aria-hidden="true" />
                                <span>{phoneCtaLabel}</span>
                              </a>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 17: FAMILY AND GROUP ORDER EXPERIENCE */}
      <section className="w-full max-w-full overflow-hidden bg-[#19140F] py-16 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D9A441]">
                OILA VA DÖSTLAR DAVRASI UÇUN
              </span>
              <h2 className="mt-2 font-editorial text-3xl leading-tight font-bold text-[#FFF8ED] sm:text-5xl">
                Bir lagan oş, bir dasturxon mehr.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#D5C6B1]">
                Mehmon kutyapsizmi yoki yaqinlaringiz bilan dasturxon atrofida jam bölmoqçimisiz?
                Kilogrammlik oşlarimizdan özingizga mosini tanlang.
              </p>

              {/* Serving Calculator */}
              <div className="mt-7 rounded-3xl border border-[#8C642F]/45 bg-[#261C14] p-6">
                <div className="flex items-center gap-2.5">
                  <Users className="h-5 w-5 text-[#D9A441]" aria-hidden="true" />
                  <h3 className="font-display-serif text-xl font-bold text-[#FFF8ED]">
                    Neça kişilik oş kerak?
                  </h3>
                </div>
                <p className="mt-1.5 text-xs text-[#D5C6B1]">
                  Devzira palov, Çust oşi va Lazer palovning 1 kg buyurtmasi 8 kişiga möljallangan.
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <label htmlFor="guest-count-input" className="text-sm font-medium text-[#FFF8ED]">
                    Mehmonlar soni:
                  </label>
                  <input
                    id="guest-count-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="8"
                    value={guestCountInput}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, '');
                      setGuestCountInput(digitsOnly);
                    }}
                    className="h-11 w-28 rounded-xl border border-[#8C642F]/60 bg-[#19140F] px-3 text-center text-base font-bold text-[#F4C76B] placeholder:text-[#D5C6B1]/40 focus:border-[#D9A441] focus:outline-none"
                  />
                  <span className="text-sm text-[#D5C6B1]">kişi</span>
                </div>

                <div className="mt-4 rounded-2xl border border-[#8C642F]/30 bg-[#19140F] p-4">
                  <p className="text-sm text-[#FFF8ED]">
                    Taxminiy kerakli miqdor:{' '}
                    <span className="font-bold text-[#F4C76B]">
                      {guestCount > 0
                        ? `${exactKgNeeded.toFixed(exactKgNeeded % 1 === 0 ? 0 : 1)} kg`
                        : '—'}
                    </span>
                  </p>
                  {guestCount > 0 && !isExactWholeKg && (
                    <p className="mt-1.5 text-xs text-[#D5C6B1]">
                      Onlayn buyurtmada faqat 1 kg (8 kişilik) variant narxi tasdiqlangan. Aniq miqdor
                      va narxni kelişiş uçun qönğiroq qiling.
                    </p>
                  )}
                  <a
                    href={formatPhoneHref(settings.primary_phone)}
                    className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D9A441]/15 px-4 py-2 text-sm font-semibold text-[#F4C76B] hover:bg-[#D9A441]/25"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Maslahat oliş</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Three Confirmed Group Products */}
            <div className="grid min-w-0 gap-4 sm:grid-cols-3 lg:col-span-7">
              {groupProducts.map((gp) => (
                <div
                  key={gp.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-[#8C642F]/40 bg-[#261C14]/85"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#19140F]">
                    <img
                      src={gp.image_url || '/images/zigir-osh.webp'}
                      alt={gp.name_uz}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallback) {
                          target.dataset.fallback = '1';
                          target.src = '/images/zigir-osh.webp';
                        }
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                      {gp.name_uz}
                    </h3>
                    <p className="mt-1 text-xs text-[#D5C6B1]">1 kg / 8 kişilik</p>
                    <p className="mt-3 text-xl font-extrabold text-[#F4C76B]">
                      {gp.price_uzs ? formatUzs(gp.price_uzs) : gp.price_display_uz}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(gp)}
                      className="mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0C0B09] transition-colors hover:bg-[#F4C76B]"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>Savatga qöşiş</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT DETAIL MODAL */}
      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[#8C642F]/50 bg-[#19140F] p-5 shadow-2xl sm:rounded-3xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="product-modal-title" className="font-display-serif text-2xl font-bold text-[#FFF8ED]">
                  {activeProduct.name_uz}
                </h3>
                {activeProduct.alternative_names.length > 0 && (
                  <p className="text-xs text-[#D9A441]">
                    ({activeProduct.alternative_names.join(', ')})
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="Yopiş"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#8C642F]/40 text-[#D5C6B1] hover:text-[#FFF8ED]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#8C642F]/30">
              <Image
                src={activeProduct.image_url}
                alt={activeProduct.name_uz}
                fill
                sizes="(max-width: 640px) 100vw, 560px"
                className="object-cover"
              />
              <span className="absolute right-2.5 bottom-2.5 rounded-full bg-[#0C0B09]/80 px-2.5 py-1 text-[11px] text-[#D5C6B1]">
                {IMAGE_SOURCE_LABELS[activeProduct.image_source_type] || 'Illyustrativ surat'}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#D5C6B1]">
              {activeProduct.full_description_uz || activeProduct.short_description_uz}
            </p>

            {/* Variants if present */}
            {activeProduct.variants && activeProduct.variants.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#D9A441]">
                  Variantni tanlang
                </p>
                <div className="grid gap-2">
                  {activeProduct.variants.map((v) => {
                    const isSelected = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`flex min-h-12 items-center justify-between rounded-2xl border px-4 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#D9A441] bg-[#261C14]'
                            : 'border-[#8C642F]/35 bg-[#0C0B09]/60 hover:border-[#8C642F]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#FFF8ED]">{v.label_uz}</p>
                          {v.servings_count && (
                            <p className="text-xs text-[#D5C6B1]">{v.servings_count} kishilik</p>
                          )}
                        </div>
                        <span className="text-sm font-bold text-[#F4C76B]">
                          {v.price_uzs ? formatUzs(v.price_uzs) : v.price_display_uz}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Modal Action */}
            <div className="mt-6 border-t border-[#8C642F]/30 pt-5">
              {(() => {
                const canOrderOnline = selectedVariant
                  ? selectedVariant.online_order_enabled &&
                    selectedVariant.is_available &&
                    Boolean(selectedVariant.price_uzs)
                  : activeProduct.online_order_enabled &&
                    activeProduct.is_available &&
                    Boolean(activeProduct.price_uzs);

                if (!activeProduct.is_available) {
                  return (
                    <p className="text-center text-sm font-medium text-rose-300">
                      Bu taom hozirça mavjud emas.
                    </p>
                  );
                }

                if (canOrderOnline) {
                  const unitPrice = selectedVariant
                    ? selectedVariant.price_uzs!
                    : activeProduct.price_uzs!;
                  const unitLabel = selectedVariant
                    ? selectedVariant.unit_uz
                    : activeProduct.measurement_unit_uz;

                  return (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Kamaytiriş"
                          onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#8C642F]/50 bg-[#261C14] text-[#FFF8ED]"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-8 text-center text-lg font-bold text-[#FFF8ED]">
                          {modalQty}
                        </span>
                        <button
                          type="button"
                          aria-label="Köpaytiriş"
                          onClick={() => setModalQty((q) => Math.min(50, q + 1))}
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#8C642F]/50 bg-[#261C14] text-[#FFF8ED]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          addItem({
                            productId: activeProduct.id,
                            variantId: selectedVariant ? selectedVariant.id : null,
                            nameUz: activeProduct.name_uz,
                            variantLabelUz: selectedVariant ? selectedVariant.label_uz : null,
                            unitUz: unitLabel,
                            unitPriceUzs: unitPrice,
                            quantity: modalQty,
                            imageUrl: activeProduct.image_url,
                          });
                          setActiveProduct(null);
                        }}
                        className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-[#0C0B09] hover:bg-[#F4C76B]"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>Savatga qöşiş — {formatUzs(unitPrice * modalQty)}</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    <p className="text-xs text-[#D5C6B1]">
                      Bu taom yoki tanlangan variant narxi va mavjudligi operator orqali aniqlanadi.
                    </p>
                    <a
                      href={formatPhoneHref(settings.primary_phone)}
                      onClick={() =>
                        trackEvent('phone_click', {
                          location: 'product_modal',
                          product: activeProduct.name_uz,
                        })
                      }
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-[#0C0B09] hover:bg-[#F4C76B]"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Telefon orqali buyurtma — {settings.primary_phone}</span>
                    </a>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
