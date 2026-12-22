import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Maxfiylik siyosati | Urganç Ziğir Oşi Markazi',
  description: 'Urganç Ziğir Oşi Markazi mijozlarining şaxsiy maʼlumotlarini himoya qiliş siyosati.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0C0B09] px-4 py-12 text-[#FFF8ED] sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#D9A441] hover:text-[#F4C76B]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Boş sahifaga qaytiş</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-[#8C642F]/40 bg-[#19140F] p-6 sm:p-10">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-[#D9A441]" />
            <h1 className="font-editorial text-3xl font-bold sm:text-4xl">Maxfiylik siyosati</h1>
          </div>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#D5C6B1] sm:text-base">
            <p>
              <strong className="text-[#FFF8ED]">Urganç Ziğir Oşi Markazi</strong> mijozlarining
              şaxsiy maʼlumotlarini hurmat qiladi va ularni faqat buyurtmalarni bajariş hamda
              aloqa örnatiş maqsadida qayta işlaydi.
            </p>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                1. Qanday maʼlumotlar yiğiladi?
              </h2>
              <p className="mt-1">
                Onlayn buyurtma yoki marosim sörovi yuborilganda ismingiz, telefon raqamingiz,
                yetkazib beriş tanlansa manzilingiz, möljal va buyurtma izohingiz saqlanadi.
              </p>
            </div>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                2. Maʼlumotlardan foydalaniş
              </h2>
              <p className="mt-1">
                Kiritilgan maʼlumotlar faqat buyurtmangizni tasdiqlaş, tayyorlaş, yetkazib beriş
                va sizga xizmat körsatiş uçun işlatiladi. Maʼlumotlar uçinçi şaxslarga
                sotilmaydi.
              </p>
            </div>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                3. Buyurtmani kuzatiş xavfsizligi
              </h2>
              <p className="mt-1">
                Har bir buyurtma uçun maxsus şaxsiy kuzatuv havolasi yaratiladi. Oçiq kuzatuv
                sahifasida boşqa mijozlarning telefon raqami, ismi yoki manzili körsatilmaydi.
              </p>
            </div>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                4. Boğlaniş
              </h2>
              <p className="mt-1">
                Maʼlumotlaringizni özgartiriş yoki öçiriş böyiça savollar uçun{' '}
                <a href="tel:+998975130148" className="font-semibold text-[#F4C76B] underline">
                  +998 (97) 513-01-48
                </a>{' '}
                raqamiga murojaat qilishingiz mumkin.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
