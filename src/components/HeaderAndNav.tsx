'use client';

import React, { useEffect, useState } from 'react';
import { Menu, Phone, ShoppingBag, UtensilsCrossed, X } from 'lucide-react';
import type { BusinessSettings } from '@/types/database';
import { formatPhoneHref, formatUzs } from '@/lib/format';
import { trackEvent } from '@/lib/analytics';
import { BrandLogo } from './BrandLogo';
import { useCart } from './CartContext';

interface HeaderAndNavProps {
  settings: BusinessSettings;
  onOpenOrderChoice: () => void;
}

const NAV_LINKS = [
  { href: '#bosh-sahifa', label: 'Bosh sahifa' },
  { href: '#taomlar', label: 'Taomlar' },
  { href: '#osh-ustasi', label: 'Usta haqida' },
  { href: '#marosimlar', label: 'Marosimlar' },
  { href: '#manzil', label: 'Manzil' },
];

export function HeaderAndNav({ settings, onOpenOrderChoice }: HeaderAndNavProps) {
  const { totalItemsCount, subtotalUzs, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Sticky Header */}
      <header
        className={`sticky top-0 z-50 w-full max-w-full transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#8C642F]/35 bg-[#0C0B09]/95 shadow-lg shadow-black/40 backdrop-blur-md'
            : 'border-b border-transparent bg-[#0C0B09]/80 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:gap-4 sm:px-6 lg:px-8">
          <a
            href="#bosh-sahifa"
            aria-label={settings.business_name}
            className="min-w-0 flex-1 lg:flex-none"
          >
            <BrandLogo logoUrl={settings.logo_url} businessName={settings.business_name} />
          </a>

          {/* Desktop Nav */}
          <nav aria-label="Asosiy navigatsiya" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#D5C6B1] transition-colors hover:text-[#F4C76B]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <a
              href={formatPhoneHref(settings.primary_phone)}
              onClick={() => trackEvent('phone_click', { location: 'header_mobile' })}
              aria-label="Qo‘ng‘iroq qilish"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#8C642F]/50 bg-[#19140F] text-[#F4C76B] transition-colors hover:border-[#D9A441] sm:hidden"
            >
              <Phone className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Savat (${totalItemsCount} ta mahsulot)`}
              className="relative inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#8C642F]/50 bg-[#19140F] px-2.5 text-sm font-semibold text-[#FFF8ED] transition-colors hover:border-[#D9A441] sm:h-11 sm:px-3.5"
            >
              <ShoppingBag className="h-4 w-4 text-[#D9A441]" />
              <span className="hidden sm:inline">Savat</span>
              {totalItemsCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D9A441] px-1.5 text-xs font-extrabold text-[#0C0B09]">
                  {totalItemsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                trackEvent('hero_order_click', { location: 'header' });
                onOpenOrderChoice();
              }}
              className="hidden h-11 shrink-0 items-center justify-center rounded-full bg-[#D9A441] px-5 text-sm font-bold text-[#0C0B09] transition-all duration-200 hover:bg-[#F4C76B] active:scale-[0.98] sm:inline-flex"
            >
              Buyurtma berish
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyuni ochish"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#8C642F]/50 bg-[#19140F] text-[#FFF8ED] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#8C642F]/30 bg-[#19140F] px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobil navigatsiya">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-12 items-center rounded-xl px-3 text-base font-medium text-[#FFF8ED] transition-colors hover:bg-[#261C14] hover:text-[#F4C76B]"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-2 border-t border-[#8C642F]/30 pt-3">
                <a
                  href={formatPhoneHref(settings.primary_phone)}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-4 text-sm font-bold text-[#0C0B09]"
                >
                  <Phone className="h-4 w-4" />
                  <span>{settings.primary_phone}</span>
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Smart Mobile Fixed Bottom Bar */}
      <nav
        aria-label="Tezkor mobil navigatsiya"
        className="fixed right-0 bottom-0 left-0 z-50 w-full max-w-full border-t border-[#D4A017]/30 bg-[#0B0A09]/95 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        {totalItemsCount > 0 ? (
          <button
            type="button"
            onClick={openCart}
            className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-full bg-[#D4A017] px-4 py-2 text-sm font-extrabold text-[#0B0A09] shadow-lg shadow-[#D4A017]/20 active:scale-[0.99]"
          >
            <span className="truncate">Savat ({totalItemsCount} ta)</span>
            <span className="shrink-0">Jami: {formatUzs(subtotalUzs)} →</span>
          </button>
        ) : (
          <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2.5">
            <a
              href={formatPhoneHref(settings.delivery_phone)}
              onClick={() => trackEvent('delivery_click', { location: 'mobile_bottom_bar' })}
              className="flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-full border border-[#D4A017]/40 bg-[#161311] px-3 text-xs font-bold text-[#F5C144] active:bg-[#261C14] sm:text-sm"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Qo‘ng‘iroq qilish</span>
            </a>

            <a
              href="#taomlar"
              className="flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-full bg-[#D4A017] px-3 text-xs font-extrabold text-[#0B0A09] active:bg-[#F5C144] sm:text-sm"
            >
              <UtensilsCrossed className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Menyu</span>
            </a>
          </div>
        )}
      </nav>
    </>
  );
}
