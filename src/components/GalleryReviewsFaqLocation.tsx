'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Quote,
  Truck,
} from 'lucide-react';
import type {
  BusinessException,
  BusinessHours,
  BusinessSettings,
  FaqItem,
  GalleryAsset,
  Testimonial,
} from '@/types/database';
import { formatPhoneHref, getTashkentOpeningStatus } from '@/lib/format';
import { trackEvent } from '@/lib/analytics';
import { BrandLogo, InstagramIcon } from './BrandLogo';

// Easily editable location & developer contact constants
const YANDEX_MAP_LAT = 41.576597;
const YANDEX_MAP_LON = 60.609009;
const YANDEX_NAVIGATOR_URL = `https://yandex.uz/maps/?rtext=~${YANDEX_MAP_LAT}%2C${YANDEX_MAP_LON}&rtt=auto`;
const DEVELOPER_TELEGRAM_URL = 'https://t.me/urganch_zigir_palov';

interface GalleryReviewsFaqLocationProps {
  settings: BusinessSettings;
  hours: BusinessHours[];
  exceptions: BusinessException[];
  gallery: GalleryAsset[];
  testimonials: Testimonial[];
  faq: FaqItem[];
  onOpenOrderChoice: () => void;
}

const STREAMLINED_FAQ = [
  {
    id: 'faq-1',
    question_uz: 'Buyurtma qança vaqtda tayyor böladi?',
    answer_uz: 'Buyurtma asosida 40 daqiqada yangi qozonda tayyorlanadi.',
  },
  {
    id: 'faq-2',
    question_uz: 'Urganç böylab dastavka bormi?',
    answer_uz:
      'Ha, yetkazib beriş xizmati mavjud. Dastavka narxi va vaqtini +998 (77) 736-08-88 raqami orqali aniqlaştiring.',
  },
  {
    id: 'faq-3',
    question_uz: '1 kg oş neça kişiga yetadi?',
    answer_uz: 'Örtaça 4–5 kişiga bemalol yetadi.',
  },
  {
    id: 'faq-4',
    question_uz: 'Zalga kelib ovqatlaniş yoki joy bron qiliş mumkinmi?',
    answer_uz:
      'Ha, zalimizga taşrif buyurişingiz yoki +998 (97) 513-01-48 raqami orqali oldindan joy band qilişingiz mumkin. Manzilimiz: Eski maşina bozori röparasi.',
  },
];

export function GalleryReviewsFaqLocation({
  settings,
  hours,
  exceptions,
  testimonials,
  onOpenOrderChoice,
}: GalleryReviewsFaqLocationProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(STREAMLINED_FAQ[0].id);

  const openingStatus = getTashkentOpeningStatus(
    hours,
    exceptions,
    settings.is_temporarily_closed,
    settings.temporary_closure_note_uz,
    settings.last_order_cutoff_minutes
  );

  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* REAL CUSTOMER FEEDBACK */}
      <section className="bg-[#0B0A09] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4A017]">
                MEHMONLARIMIZ FIKRI
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-bold text-[#FAF6F0] sm:text-5xl">
                Eng yaxşi baho — mehmonimizning roziligi
              </h2>
              <p className="mt-3 text-base text-[#D5C6B1]">
                Oşimizni tatib körgan mehmonlarimizning samimiy fikrlari bilan tanişing.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={settings.instagram_main_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('instagram_business_click', { location: 'reviews' })}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D4A017] px-5 py-2.5 text-sm font-bold text-[#0B0A09] hover:bg-[#F5C144]"
              >
                <InstagramIcon className="h-4 w-4" />
                <span>Instagramda kuzatiş</span>
              </a>
              <a
                href={settings.yandex_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4A017]/40 bg-[#161311] px-5 py-2.5 text-sm font-semibold text-[#F5C144] hover:border-[#D4A017]"
              >
                <span>Yandex Mapsʼda fikrlarni köriş</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-3xl border border-[#D4A017]/25 bg-[#161311] p-6 sm:p-8"
              >
                <div>
                  <Quote className="h-8 w-8 text-[#AC4514]" aria-hidden="true" />
                  <p className="mt-4 font-display-serif text-xl leading-relaxed text-[#FAF6F0] sm:text-2xl">
                    “{t.quote_uz}”
                  </p>
                </div>
                <footer className="mt-6 text-sm font-semibold text-[#D4A017]">
                  — {t.author_label_uz}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* STREAMLINED FAQ ACCORDION (4 KEY QUESTIONS) */}
      <section className="bg-[#161311] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4A017]">
              KÖP BERILADIGAN SAVOLLAR
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-bold text-[#FAF6F0] sm:text-5xl">
              Savollaringiz bormi?
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {STREAMLINED_FAQ.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#D4A017]/25 bg-[#0B0A09]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpenFaqId(isOpen ? null : item.id);
                      if (!isOpen) trackEvent('faq_open', { question: item.question_uz });
                    }}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#FAF6F0] hover:text-[#F5C144]"
                  >
                    <span>{item.question_uz}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#D4A017] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#D4A017]/15 px-5 py-4 text-sm leading-relaxed text-[#D5C6B1]">
                      {item.answer_uz}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LOCATION AND CONTACT */}
      <section id="manzil" className="w-full max-w-full overflow-hidden bg-[#0B0A09] py-16 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4A017]">
                MEHMONIMIZ BÖLING
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-bold text-[#FAF6F0] sm:text-5xl">
                Dasturxonimizga marhamat!
              </h2>
              <p className="mt-3 text-base text-[#D5C6B1]">
                Yaqinlaringiz bilan kelib, issiqina oşimizdan bahramand böling yoki uyingizga
                buyurtma qiling — Xorazm mehri bilan xizmatdamiz.
              </p>

              {/* Dynamic Asia/Tashkent Status */}
              <div
                suppressHydrationWarning
                className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#D4A017]/35 bg-[#161311] px-4 py-2 text-sm"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    openingStatus.isOpen ? 'bg-emerald-400' : 'bg-rose-400'
                  }`}
                />
                <span className="font-bold text-[#FAF6F0]" suppressHydrationWarning>
                  {openingStatus.labelUz}
                </span>
                <span className="text-xs text-[#D5C6B1]" suppressHydrationWarning>
                  • {openingStatus.detailUz}
                </span>
              </div>

              <div className="mt-6 space-y-4 rounded-3xl border border-[#D4A017]/25 bg-[#161311] p-6">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#FAF6F0]">{settings.address_full}</p>
                    <p className="text-sm text-[#D5C6B1]">Möljal: {settings.landmark}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-[#D4A017]" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#FAF6F0]">Har kuni 08:30 – 22:30</p>
                </div>

                <div className="border-t border-[#D4A017]/20 pt-4">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#D4A017]">
                    Telefon raqamlarimiz
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <a
                      href={formatPhoneHref(settings.primary_phone)}
                      onClick={() => trackEvent('phone_click', { location: 'contact_primary' })}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A017]/50 bg-[#0B0A09] px-3.5 py-2 text-sm font-bold text-[#F5C144] hover:bg-[#D4A017]/10"
                    >
                      <Phone className="h-4 w-4 shrink-0" />
                      <div>
                        <span className="block text-[10px] font-normal text-[#D5C6B1]">
                          Buyurtma va joy band qiliş
                        </span>
                        <span>{settings.primary_phone}</span>
                      </div>
                    </a>

                    <a
                      href={formatPhoneHref(settings.delivery_phone)}
                      onClick={() => trackEvent('delivery_click', { location: 'contact_delivery' })}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C65A1E]/60 bg-[#0B0A09] px-3.5 py-2 text-sm font-bold text-[#F5C144] hover:bg-[#C65A1E]/10"
                    >
                      <Truck className="h-4 w-4 shrink-0 text-[#C65A1E]" />
                      <div>
                        <span className="block text-[10px] font-normal text-[#D5C6B1]">
                          Yetkazib beriş (Dastavka)
                        </span>
                        <span>{settings.delivery_phone}</span>
                      </div>
                    </a>

                    <a
                      href={formatPhoneHref(settings.additional_phone_1)}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A017]/25 bg-[#0B0A09]/70 px-3.5 py-2 text-sm font-semibold text-[#FAF6F0] hover:border-[#D4A017]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#D4A017]" />
                      <span>{settings.additional_phone_1}</span>
                    </a>

                    <a
                      href={formatPhoneHref(settings.additional_phone_2)}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A017]/25 bg-[#0B0A09]/70 px-3.5 py-2 text-sm font-semibold text-[#FAF6F0] hover:border-[#D4A017]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#D4A017]" />
                      <span>{settings.additional_phone_2}</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={settings.yandex_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('directions_click', { provider: 'yandex' })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D4A017] px-6 py-3 text-sm font-bold text-[#0B0A09] hover:bg-[#F5C144]"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Yandex Mapsʼda oçiş</span>
                </a>
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('directions_click', { provider: 'google' })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4A017]/40 bg-[#161311] px-6 py-3 text-sm font-semibold text-[#FAF6F0] hover:border-[#D4A017]"
                >
                  <span>Google Mapsʼda qidiriş</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Right Live Yandex Map */}
            <div className="min-w-0 lg:col-span-6">
              <div className="relative z-0 isolate w-full max-w-full overflow-hidden rounded-2xl border border-[#D4A017]/30 bg-[#161311]">
                <div className="relative z-0 h-[300px] w-full md:h-[380px]">
                  <iframe
                    title="Urganç Ziğir Oşi Markazi — Yandex Xarita"
                    src={`https://yandex.uz/map-widget/v1/?ll=${YANDEX_MAP_LON}%2C${YANDEX_MAP_LAT}&z=16&pt=${YANDEX_MAP_LON},${YANDEX_MAP_LAT},pm2rdm`}
                    className="h-full w-full border-0"
                    loading="lazy"
                    allowFullScreen
                  />
                </div>
                <div className="border-t border-[#D4A017]/20 p-5 sm:p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#D4A017]">
                    XORAZM • URGANCH
                  </p>
                  <h3 className="mt-1 font-display-serif text-xl font-bold text-[#FAF6F0]">
                    Eski mashina bozori ro‘parasi
                  </h3>
                  <p className="mt-1.5 text-sm text-[#D5C6B1]">{settings.address_full}</p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <a
                      href={YANDEX_NAVIGATOR_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('directions_click', { provider: 'yandex_navigator' })}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D4A017] px-5 py-2.5 text-xs font-bold text-[#0B0A09] hover:bg-[#F5C144]"
                    >
                      <MapPin className="h-4 w-4" />
                      <span>Yandex Navigator’da ochish</span>
                    </a>
                    <a
                      href={formatPhoneHref(settings.delivery_phone)}
                      onClick={() => trackEvent('delivery_click', { location: 'map_card' })}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4A017]/40 px-5 py-2.5 text-xs font-semibold text-[#F5C144] hover:border-[#D4A017]"
                    >
                      <Truck className="h-4 w-4" />
                      <span>Dastavka: {settings.delivery_phone}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#D4A017]/25 bg-[#0B0A09] pt-14 pb-24 md:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <BrandLogo
                logoUrl={settings.logo_url}
                businessName={settings.business_name}
                variant="footer"
              />
              <p className="mt-3 font-display-serif text-base text-[#F5C144]">{settings.slogan}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#D5C6B1]">
                {settings.address_full} ({settings.landmark})
              </p>
              <p className="mt-2 text-xs text-[#D5C6B1]">Har kuni 08:30 – 22:30</p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4A017]">
                Sahifalar
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#D5C6B1]">
                <li><a href="#bosh-sahifa" className="hover:text-[#F5C144]">Boş sahifa</a></li>
                <li><a href="#taomlar" className="hover:text-[#F5C144]">Taomlar</a></li>
                <li><a href="#osh-ustasi" className="hover:text-[#F5C144]">Usta haqida</a></li>
                <li><a href="#marosimlar" className="hover:text-[#F5C144]">Marosimlar</a></li>
                <li><a href="#manzil" className="hover:text-[#F5C144]">Manzil</a></li>
                <li><Link href="/maxfiylik" className="hover:text-[#F5C144]">Maxfiylik siyosati</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4A017]">
                Aloqa raqamlari
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#FAF6F0]">
                <li>
                  <a href={formatPhoneHref(settings.primary_phone)} className="hover:text-[#F5C144]">
                    {settings.primary_phone} (Buyurtma)
                  </a>
                </li>
                <li>
                  <a href={formatPhoneHref(settings.delivery_phone)} className="hover:text-[#F5C144]">
                    {settings.delivery_phone} (Dastavka)
                  </a>
                </li>
                <li>
                  <a href={formatPhoneHref(settings.additional_phone_1)} className="hover:text-[#F5C144]">
                    {settings.additional_phone_1}
                  </a>
                </li>
                <li>
                  <a href={formatPhoneHref(settings.additional_phone_2)} className="hover:text-[#F5C144]">
                    {settings.additional_phone_2}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4A017]">
                Instagram & Xarita
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#D5C6B1]">
                <li>
                  <a
                    href={settings.instagram_main_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F5C144]"
                  >
                    Instagram: {settings.instagram_main_handle}
                  </a>
                </li>
                <li>
                  <a
                    href={settings.instagram_chef_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F5C144]"
                  >
                    Osh ustasi: {settings.instagram_chef_handle}
                  </a>
                </li>
                <li>
                  <a
                    href={settings.yandex_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F5C144]"
                  >
                    Yandex Mapsʼda oçiş
                  </a>
                </li>
                <li>
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F5C144]"
                  >
                    Google Mapsʼda qidiriş
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="uzbek-ornament-line my-8" />

          <div className="flex flex-col items-center justify-between gap-3 text-center text-xs text-[#D5C6B1] sm:flex-row sm:text-left">
            <p>© {currentYear} Urganç Ziğir Oşi Markazi. Barça huquqlar himoyalangan.</p>
            <a
              href={DEVELOPER_TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#D5C6B1]/70 transition-colors hover:text-[#F5C144]"
            >
              &lt;/&gt; Sayt yaratiş — Boğlaniş
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
