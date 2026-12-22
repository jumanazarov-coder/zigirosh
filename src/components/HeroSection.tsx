'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Clock, ExternalLink, MapPin, Phone, Sparkles } from 'lucide-react';
import { InstagramIcon } from './BrandLogo';
import type { BusinessSettings } from '@/types/database';
import { formatPhoneHref } from '@/lib/format';
import { trackEvent } from '@/lib/analytics';

interface HeroSectionProps {
  settings: BusinessSettings;
  onOpenOrderChoice: () => void;
}

export function HeroSection({ settings, onOpenOrderChoice }: HeroSectionProps) {
  return (
    <section
      id="bosh-sahifa"
      className="relative w-full max-w-full overflow-hidden bg-gradient-to-b from-[#0C0B09] via-[#13100C] to-[#19140F] pt-6 pb-12 sm:pt-12 sm:pb-20"
    >
      {/* Subtle warm radial glow behind platter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#AC4514]/15 blur-[130px]"
      />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Text Content */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 flex min-w-0 flex-col items-start lg:order-1 lg:col-span-6"
          >
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
                URGANCH • XORAZM
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#AC4514]/60 bg-[#AC4514]/15 px-3 py-1 text-xs font-semibold text-[#F4C76B]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Maxsus retsept
              </span>
            </div>

            <h1 className="font-editorial text-3xl leading-tight font-bold tracking-tight break-words text-[#FFF8ED] sm:text-5xl lg:text-6xl">
              Xorazm mehri.
              <br />
              <span className="text-[#F4C76B]">Haqiqiy osh ta’mi.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D5C6B1] sm:mt-5 sm:text-lg">
              {settings.description}
            </p>

            {/* Preparation Badge */}
            <div className="mt-5 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#8C642F]/50 bg-[#261C14]/80 px-4 py-2 text-xs font-semibold text-[#FFF8ED] sm:text-sm">
              <Clock className="h-4 w-4 shrink-0 text-[#D9A441]" aria-hidden="true" />
              <span>{settings.standard_prep_minutes} daqiqada tayyor</span>
              <span className="text-xs font-normal text-[#D5C6B1]">(buyurtma asosida)</span>
            </div>

            {/* CTAs */}
            <div className="mt-6 flex w-full flex-col gap-3 sm:mt-7 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => {
                  trackEvent('hero_order_click', { location: 'hero_primary' });
                  onOpenOrderChoice();
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#D9A441] px-7 py-3 text-base font-bold text-[#0C0B09] shadow-lg shadow-[#D9A441]/15 transition-all duration-200 hover:bg-[#F4C76B] active:scale-[0.98] sm:w-auto"
              >
                Buyurtma berish
              </button>

              <a
                href="#taomlar"
                onClick={() => trackEvent('menu_view', { location: 'hero_secondary' })}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#8C642F]/70 bg-[#19140F]/80 px-6 py-3 text-base font-semibold text-[#FFF8ED] transition-colors hover:border-[#D9A441] hover:text-[#F4C76B] sm:w-auto"
              >
                Menyuni ko‘rish
              </a>

              <a
                href={formatPhoneHref(settings.reservation_phone)}
                onClick={() => trackEvent('reservation_click', { location: 'hero' })}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-[#F4C76B] underline-offset-4 hover:underline sm:justify-start"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Joy band qilish</span>
              </a>
            </div>

            {/* Trust & Location Meta */}
            <div className="mt-8 grid w-full grid-cols-1 gap-3 border-t border-[#8C642F]/30 pt-6 text-sm text-[#D5C6B1] sm:grid-cols-3">
              <a
                href={settings.instagram_main_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('instagram_business_click', { location: 'hero' })}
                className="flex items-center gap-2 transition-colors hover:text-[#F4C76B]"
              >
                <InstagramIcon className="h-4 w-4 shrink-0 text-[#C65A1E]" />
                <span>Instagramda {settings.instagram_followers_display}</span>
              </a>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#D9A441]" aria-hidden="true" />
                <span>Har kuni 08:30 – 22:30</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#D9A441]" aria-hidden="true" />
                <span>Urganch, Eski mashina bozori ro‘parasi.</span>
              </div>
            </div>
          </motion.div>

          {/* Hero Food Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 min-w-0 lg:order-2 lg:col-span-6"
          >
            <div className="relative mx-auto aspect-[4/3] w-full max-w-2xl overflow-hidden rounded-3xl border border-[#8C642F]/45 bg-[#261C14] shadow-2xl shadow-black/60 lg:aspect-[5/4]">
              <motion.div
                animate={{ scale: [1, 1.035, 1] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                className="relative h-full w-full"
              >
                <Image
                  src={settings.hero_image_url || '/images/zigir-osh.jpg'}
                  alt="Urganch Zig‘ir Oshi Markazi — Xorazm zig‘ir oshi an’anaviy laganda"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0B09]/70 via-transparent to-transparent"
              />
              <div className="absolute right-4 bottom-4 left-4 flex items-end justify-start gap-4">
                <div className="rounded-2xl border border-[#8C642F]/40 bg-[#0C0B09]/85 px-4 py-2.5 backdrop-blur-md">
                  <p className="text-xs font-medium text-[#D5C6B1]">Asosiy taomimiz</p>
                  <p className="font-display-serif text-base font-bold text-[#FFF8ED] sm:text-lg">
                    Zig‘ir osh — 30 000 so‘m
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Four Horizontal Trust Indicators */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 lg:grid-cols-4 lg:gap-5">
          <div className="rounded-2xl border border-[#8C642F]/30 bg-[#19140F]/90 p-4 sm:p-5">
            <p className="font-editorial text-2xl font-bold text-[#F4C76B] sm:text-3xl">
              {settings.standard_prep_minutes} daqiqa
            </p>
            <p className="mt-1 text-xs text-[#D5C6B1] sm:text-sm">Buyurtma asosida tayyorlanadi</p>
          </div>

          <a
            href={settings.instagram_main_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('instagram_business_click', { location: 'trust_bar' })}
            className="group rounded-2xl border border-[#8C642F]/30 bg-[#19140F]/90 p-4 transition-colors hover:border-[#D9A441]/60 sm:p-5"
          >
            <p className="font-editorial text-2xl font-bold text-[#F4C76B] sm:text-3xl">59,4 ming</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#D5C6B1] group-hover:text-[#FFF8ED] sm:text-sm">
              <span>Instagram kuzatuvchilari</span>
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </p>
          </a>

          <a
            href={settings.yandex_maps_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('directions_click', { location: 'trust_bar_yandex' })}
            className="group rounded-2xl border border-[#8C642F]/30 bg-[#19140F]/90 p-4 transition-colors hover:border-[#D9A441]/60 sm:p-5"
          >
            <p className="font-editorial text-2xl font-bold text-[#F4C76B] sm:text-3xl">
              {settings.yandex_rating_display}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#D5C6B1] group-hover:text-[#FFF8ED] sm:text-sm">
              <span>Yandex Maps bahosi</span>
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </p>
          </a>

          <div className="rounded-2xl border border-[#8C642F]/30 bg-[#19140F]/90 p-4 sm:p-5">
            <p className="font-editorial text-2xl font-bold text-[#F4C76B] sm:text-3xl">Har kuni</p>
            <p className="mt-1 text-xs text-[#D5C6B1] sm:text-sm">08:30 – 22:30</p>
          </div>
        </div>
      </div>
    </section>
  );
}
