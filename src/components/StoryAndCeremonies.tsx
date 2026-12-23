'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Clock,
  Flame,
  Phone,
  Sparkles,
  Truck,
  Utensils,
} from 'lucide-react';
import { InstagramIcon } from './BrandLogo';
import type { BusinessSettings } from '@/types/database';
import { formatPhoneHref, formatUzbekPhoneInput, normalizeUzbekPhone } from '@/lib/format';
import { trackEvent } from '@/lib/analytics';
import { TactileStepper } from './TactileStepper';

interface StoryAndCeremoniesProps {
  settings: BusinessSettings;
  onOpenOrderChoice: () => void;
}

export function StoryAndCeremonies({ settings }: StoryAndCeremoniesProps) {
  const [showForm, setShowForm] = useState(false);
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('+998 ');
  const [cDate, setCDate] = useState('');
  const [cGuests, setCGuests] = useState('50');
  const [cNote, setCNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isCeremonyPhoneValid = Boolean(normalizeUzbekPhone(cPhone));

  const handleCeremonySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    if (!normalizeUzbekPhone(cPhone)) {
      setErrorMsg('Telefon raqamingizni töliq kiriting (+998 XX XXX XX XX).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/ceremonies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: cName,
          customerPhone: cPhone,
          eventDate: cDate,
          guestCount: Number(cGuests),
          note: cNote,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Xatolik yuz berdi. Iltimos, qayta urinib köring.');
        setSubmitting(false);
        return;
      }
      trackEvent('ceremony_inquiry', { guests: Number(cGuests) });
      setSubmitted(true);
    } catch {
      setErrorMsg('Internet aloqasini tekşiring va qayta urinib köring.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* SECTION 18: WEDDINGS AND CEREMONIES */}
      <section id="marosimlar" className="relative w-full max-w-full overflow-hidden bg-[#0C0B09] py-16 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl border border-[#AC4514]/45 bg-gradient-to-br from-[#261C14] via-[#19140F] to-[#0C0B09] p-5 sm:p-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D9A441]">
                TÖY VA MAROSIMLAR
              </span>
              <h2 className="mt-2 font-editorial text-3xl leading-tight font-bold text-[#FFF8ED] sm:text-5xl">
                Katta dasturxonga katta mehr.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#D5C6B1]">
                Töy, ziyofat va marosimlaringiz uçun katta qozonlarda oş tayyorlaymiz. Mehmonlar
                soni, kerakli miqdor va xizmat tafsilotlarini birgalikda kelişib olamiz.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm((v) => !v)}
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#D9A441] px-7 py-3 text-sm font-bold text-[#0C0B09] transition-colors hover:bg-[#F4C76B]"
                >
                  Marosim uçun boğlaniş
                </button>
                <a
                  href={formatPhoneHref(settings.primary_phone)}
                  onClick={() => trackEvent('phone_click', { location: 'ceremony_section' })}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#8C642F]/70 bg-[#0C0B09]/70 px-6 py-3 text-sm font-semibold text-[#FFF8ED] hover:border-[#D9A441] hover:text-[#F4C76B]"
                >
                  <Phone className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
                  <span>Qönğiroq qiliş</span>
                </a>
              </div>

              {showForm && (
                <div className="mt-7 rounded-2xl border border-[#8C642F]/45 bg-[#0C0B09]/85 p-5">
                  {submitted ? (
                    <div className="flex items-start gap-3 text-sm text-emerald-200">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      <p>
                        Sörovingiz yuborildi. Tafsilotlarni kelişiş uçun siz bilan boğlanamiz.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleCeremonySubmit} className="space-y-3.5">
                      {errorMsg && (
                        <p role="alert" className="text-xs font-medium text-rose-300">
                          {errorMsg}
                        </p>
                      )}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cer-name" className="mb-1 block text-xs text-[#D5C6B1]">
                            Ismingiz *
                          </label>
                          <input
                            id="cer-name"
                            type="text"
                            required
                            value={cName}
                            onChange={(e) => setCName(e.target.value)}
                            className="h-11 w-full rounded-xl border border-[#8C642F]/50 bg-[#19140F] px-3 text-sm text-[#FFF8ED] focus:border-[#D9A441] focus:outline-none"
                          />
                        </div>
                        <div>
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <label htmlFor="cer-phone" className="block text-xs text-[#D5C6B1]">
                              Telefon raqamingiz *
                            </label>
                            {isCeremonyPhoneValid && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                Tasdiqlandi
                              </span>
                            )}
                          </div>
                          <input
                            id="cer-phone"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel"
                            maxLength={20}
                            required
                            value={cPhone}
                            onChange={(e) => {
                              const next = formatUzbekPhoneInput(e.target.value, cPhone);
                              setCPhone(next);
                              if (errorMsg && normalizeUzbekPhone(next)) {
                                setErrorMsg(null);
                              }
                            }}
                            placeholder="+998 99 888 66 55"
                            className={`h-11 w-full rounded-xl border bg-[#19140F] px-3 text-sm tracking-wide text-[#FFF8ED] focus:outline-none ${
                              isCeremonyPhoneValid
                                ? 'border-emerald-500/60 focus:border-emerald-400'
                                : 'border-[#8C642F]/50 focus:border-[#D9A441]'
                            }`}
                          />
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cer-date" className="mb-1 block text-xs text-[#D5C6B1]">
                            Marosim sanasi *
                          </label>
                          <input
                            id="cer-date"
                            type="date"
                            required
                            value={cDate}
                            onChange={(e) => setCDate(e.target.value)}
                            className="h-11 w-full rounded-xl border border-[#8C642F]/50 bg-[#19140F] px-3 text-sm text-[#FFF8ED] focus:border-[#D9A441] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="cer-guests" className="mb-1 block text-xs text-[#D5C6B1]">
                            Mehmonlar soni *
                          </label>
                          <TactileStepper
                            inputId="cer-guests"
                            value={Number.parseInt(cGuests || '0', 10) || 0}
                            rawValue={cGuests}
                            onRawChange={setCGuests}
                            onChange={(n) => setCGuests(String(n))}
                            min={10}
                            max={5000}
                            step={10}
                            size="md"
                            fullWidth
                            allowEmpty
                            inputAriaLabel="Mehmonlar soni"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="cer-note" className="mb-1 block text-xs text-[#D5C6B1]">
                          Qöşimça izoh
                        </label>
                        <textarea
                          id="cer-note"
                          rows={2}
                          value={cNote}
                          onChange={(e) => setCNote(e.target.value)}
                          className="w-full rounded-xl border border-[#8C642F]/50 bg-[#19140F] p-3 text-sm text-[#FFF8ED] focus:border-[#D9A441] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="min-h-11 w-full rounded-full bg-[#D9A441] px-6 py-2.5 text-sm font-bold text-[#0C0B09] hover:bg-[#F4C76B] disabled:opacity-60"
                      >
                        {submitting ? 'Yuborilmoqda...' : 'Sörov yuboriş'}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#8C642F]/40 bg-[#161311] lg:col-span-6">
              <img
                src={settings.ceremony_image_url || '/images/toy-oshi-kazan.webp'}
                alt="Töy va marosimlar uçun katta qozonda oş tayyorlaş"
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 19: FOUNDER AND HEAD CHEF ("Usta haqida") */}
      <section id="osh-ustasi" className="bg-[#19140F] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#D4A017]/30 bg-[#161311] shadow-2xl lg:col-span-5">
              <Image
                src="/images/chef-mansurbek.webp"
                alt="Mansurbek Yusupov — Boş Oşpaz"
                fill
                loading="eager"
                decoding="async"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div className="absolute right-4 bottom-4 left-4 rounded-xl border border-[#D4A017]/40 bg-[#0B0A09]/90 px-4 py-2.5">
                <p className="text-xs font-bold tracking-wide text-[#F5C144] sm:text-sm">
                  Mansurbek Yusupov — Boş Oşpaz
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D9A441]">
                OŞ ORTIDAGI INSON
              </span>
              <h2 className="mt-2 font-editorial text-3xl leading-tight font-bold text-[#FFF8ED] sm:text-5xl">
                {settings.founder_name}
              </h2>
              <p className="mt-1.5 text-sm font-semibold text-[#F4C76B] sm:text-base">
                {settings.founder_title}
              </p>

              <div className="mt-5 space-y-3 text-base leading-relaxed text-[#D5C6B1]">
                <p>
                  Xorazmda mehmonni oçiq yuz, samimiy söz va tökin dasturxon bilan kutib
                  olişadi. Urganç Ziğir Oşi Markazida ham ana şu mehmondöstlik anʼanalarini
                  davom ettiramiz.
                </p>
                <p>
                  Biz uçun oş şunçaki taom emas. U oila, döstlar va yaqinlarni bir dasturxon
                  atrofida jamlaydigan milliy qadriyatdir.
                </p>
                <p className="font-medium text-[#FFF8ED]">
                  Har bir buyurtmaga alohida eʼtibor, har bir dasturxonga Xorazm mehri.
                </p>
              </div>

              <div className="mt-6 border-l-2 border-[#AC4514] pl-4">
                <p className="font-display-serif text-lg italic text-[#F4C76B]">
                  Yaxşi oşning siri — unga berilgan mehrda.
                </p>
              </div>

              <div className="mt-7">
                <a
                  href={settings.instagram_chef_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('instagram_owner_click', { location: 'founder_section' })}
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-[#8C642F]/70 bg-[#261C14] px-6 py-3 text-sm font-semibold text-[#FFF8ED] transition-colors hover:border-[#D9A441] hover:text-[#F4C76B]"
                >
                  <InstagramIcon className="h-4 w-4 text-[#C65A1E]" />
                  <span>Oş ustasini kuzatiş ({settings.instagram_chef_handle})</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
