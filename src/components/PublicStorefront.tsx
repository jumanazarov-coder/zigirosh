'use client';

import React, { useEffect, useState } from 'react';
import { Phone, ShoppingBag, Truck, UtensilsCrossed, X } from 'lucide-react';
import type { PublicSiteData } from '@/lib/db/repository';
import { formatPhoneHref } from '@/lib/format';
import { trackEvent } from '@/lib/analytics';
import { useCart } from './CartContext';
import { HeaderAndNav } from './HeaderAndNav';
import { HeroSection } from './HeroSection';
import { MenuSection } from './MenuSection';
import { StoryAndCeremonies } from './StoryAndCeremonies';
import { GalleryReviewsFaqLocation } from './GalleryReviewsFaqLocation';
import { CartDrawer } from './CartDrawer';

export function PublicStorefront({ initialData }: { initialData: PublicSiteData }) {
  const { syncWithCatalog, toastMessage, openCart, totalItemsCount } = useCart();
  const [orderChoiceOpen, setOrderChoiceOpen] = useState(false);

  useEffect(() => {
    syncWithCatalog(initialData.products);
  }, [initialData.products, syncWithCatalog]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#0C0B09] text-[#FFF8ED]">
      <HeaderAndNav
        settings={initialData.settings}
        onOpenOrderChoice={() => setOrderChoiceOpen(true)}
      />

      <main>
        <HeroSection
          settings={initialData.settings}
          onOpenOrderChoice={() => setOrderChoiceOpen(true)}
        />

        <MenuSection
          settings={initialData.settings}
          categories={initialData.categories}
          products={initialData.products}
        />

        <StoryAndCeremonies
          settings={initialData.settings}
          onOpenOrderChoice={() => setOrderChoiceOpen(true)}
        />

        <GalleryReviewsFaqLocation
          settings={initialData.settings}
          hours={initialData.hours}
          exceptions={initialData.exceptions}
          gallery={initialData.gallery}
          testimonials={initialData.testimonials}
          faq={initialData.faq}
          onOpenOrderChoice={() => setOrderChoiceOpen(true)}
        />
      </main>

      <CartDrawer settings={initialData.settings} />

      {/* Order Choice Modal */}
      {orderChoiceOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buyurtma berish usulini tanlang"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setOrderChoiceOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl border border-[#8C642F]/50 bg-[#19140F] p-6 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display-serif text-2xl font-bold text-[#FFF8ED]">
                Buyurtma berish
              </h3>
              <button
                type="button"
                aria-label="Yopish"
                onClick={() => setOrderChoiceOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#8C642F]/40 text-[#D5C6B1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#D5C6B1]">
              O‘zingizga qulay usulni tanlang: menyu orqali onlayn buyurtma bering yoki darhol
              qo‘ng‘iroq qiling.
            </p>

            <div className="mt-6 space-y-3">
              <a
                href="#taomlar"
                onClick={() => setOrderChoiceOpen(false)}
                className="flex min-h-14 items-center gap-3.5 rounded-2xl bg-[#D9A441] px-5 py-3 text-[#0C0B09] transition-colors hover:bg-[#F4C76B]"
              >
                <UtensilsCrossed className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-extrabold">Menyudan onlayn buyurtma</p>
                  <p className="text-xs opacity-80">Taomlarni tanlab savat orqali yuborish</p>
                </div>
              </a>

              {totalItemsCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setOrderChoiceOpen(false);
                    openCart();
                  }}
                  className="flex min-h-14 w-full items-center gap-3.5 rounded-2xl border border-[#D9A441]/60 bg-[#261C14] px-5 py-3 text-left text-[#FFF8ED]"
                >
                  <ShoppingBag className="h-5 w-5 shrink-0 text-[#F4C76B]" />
                  <div>
                    <p className="text-sm font-bold">Savatni ochish ({totalItemsCount} ta)</p>
                    <p className="text-xs text-[#D5C6B1]">Tanlangan taomlarni rasmiylashtirish</p>
                  </div>
                </button>
              )}

              <a
                href={formatPhoneHref(initialData.settings.primary_phone)}
                onClick={() => trackEvent('phone_click', { location: 'order_choice_modal' })}
                className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-[#8C642F]/50 bg-[#0C0B09] px-5 py-3 text-[#FFF8ED] hover:border-[#D9A441]"
              >
                <Phone className="h-5 w-5 shrink-0 text-[#D9A441]" />
                <div>
                  <p className="text-sm font-bold">Telefon orqali buyurtma</p>
                  <p className="text-xs text-[#F4C76B]">{initialData.settings.primary_phone}</p>
                </div>
              </a>

              <a
                href={formatPhoneHref(initialData.settings.delivery_phone)}
                onClick={() => trackEvent('delivery_click', { location: 'order_choice_modal' })}
                className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-[#8C642F]/50 bg-[#0C0B09] px-5 py-3 text-[#FFF8ED] hover:border-[#C65A1E]"
              >
                <Truck className="h-5 w-5 shrink-0 text-[#C65A1E]" />
                <div>
                  <p className="text-sm font-bold">Yetkazib berish (Dastavka)</p>
                  <p className="text-xs text-[#F4C76B]">{initialData.settings.delivery_phone}</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-50 flex items-center gap-3 rounded-full border border-[#D9A441]/60 bg-[#261C14] px-5 py-3 text-sm font-semibold text-[#FFF8ED] shadow-xl md:bottom-6"
        >
          <span className="h-2 w-2 rounded-full bg-[#D9A441]" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={openCart}
            className="text-xs font-bold text-[#F4C76B] underline"
          >
            Savat
          </button>
        </div>
      )}
    </div>
  );
}
