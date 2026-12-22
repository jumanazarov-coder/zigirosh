import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Maxfiylik siyosati | Urganch Zig‘ir Oshi Markazi',
  description: 'Urganch Zig‘ir Oshi Markazi mijozlarining shaxsiy ma’lumotlarini himoya qilish siyosati.',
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
          <span>Bosh sahifaga qaytish</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-[#8C642F]/40 bg-[#19140F] p-6 sm:p-10">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-[#D9A441]" />
            <h1 className="font-editorial text-3xl font-bold sm:text-4xl">Maxfiylik siyosati</h1>
          </div>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#D5C6B1] sm:text-base">
            <p>
              <strong className="text-[#FFF8ED]">Urganch Zig‘ir Oshi Markazi</strong> mijozlarining
              shaxsiy ma’lumotlarini hurmat qiladi va ularni faqat buyurtmalarni bajarish hamda
              aloqa o‘rnatish maqsadida qayta ishlaydi.
            </p>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                1. Qanday ma’lumotlar yig‘iladi?
              </h2>
              <p className="mt-1">
                Onlayn buyurtma yoki marosim so‘rovi yuborilganda ismingiz, telefon raqamingiz,
                yetkazib berish tanlansa manzilingiz, mo‘ljal va buyurtma izohingiz saqlanadi.
              </p>
            </div>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                2. Ma’lumotlardan foydalanish
              </h2>
              <p className="mt-1">
                Kiritilgan ma’lumotlar faqat buyurtmangizni tasdiqlash, tayyorlash, yetkazib berish
                va sizga xizmat ko‘rsatish uchun ishlatiladi. Ma’lumotlar uchinchi shaxslarga
                sotilmaydi.
              </p>
            </div>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                3. Buyurtmani kuzatish xavfsizligi
              </h2>
              <p className="mt-1">
                Har bir buyurtma uchun maxsus shaxsiy kuzatuv havolasi yaratiladi. Ochiq kuzatuv
                sahifasida boshqa mijozlarning telefon raqami, ismi yoki manzili ko‘rsatilmaydi.
              </p>
            </div>

            <div>
              <h2 className="font-display-serif text-lg font-bold text-[#FFF8ED]">
                4. Bog‘lanish
              </h2>
              <p className="mt-1">
                Ma’lumotlaringizni o‘zgartirish yoki o‘chirish bo‘yicha savollar uchun{' '}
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
