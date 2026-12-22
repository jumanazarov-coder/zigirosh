'use client';

import React, { useState } from 'react';
import type { AdminRoleId, BusinessSettings, DeliveryZone } from '@/types/database';
import type { AdminInfo } from './AdminShell';

type SettingsTab = 'delivery' | 'contact' | 'staff';

export function SettingsAdminClient({
  initialSettings,
  deliveryZones,
  currentAdmin,
}: {
  initialSettings: BusinessSettings;
  deliveryZones: DeliveryZone[];
  currentAdmin: AdminInfo | null;
}) {
  const [tab, setTab] = useState<SettingsTab>('delivery');
  const [settings, setSettings] = useState<BusinessSettings>(initialSettings);
  const [selectedRole, setSelectedRole] = useState<AdminRoleId>(
    currentAdmin?.roleId || 'owner'
  );
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 2500);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: settings.business_name,
          slogan: settings.slogan,
          primary_phone: settings.primary_phone,
          delivery_phone: settings.delivery_phone,
          additional_phone_1: settings.additional_phone_1,
          additional_phone_2: settings.additional_phone_2,
          address_full: settings.address_full,
          landmark: settings.landmark,
          delivery_rules_uz: settings.delivery_rules_uz,
          standard_prep_minutes: settings.standard_prep_minutes,
          is_temporarily_closed: settings.is_temporarily_closed,
        }),
      });
      if (res.ok) {
        showToast('Sozlamalar muvaffaqiyatli saqlandi.');
      } else {
        showToast('Xatolik: sozlamalar saqlanmadi.');
      }
    } catch {
      showToast('Tarmoq xatoligi yuz berdi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-full border border-[#D4A017]/60 bg-[#161311] px-5 py-3 text-xs font-bold text-[#F5C144] shadow-2xl"
        >
          <span className="h-2 w-2 rounded-full bg-[#D4A017]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1">
        {(
          [
            { key: 'delivery', label: 'Yetkazib beriş zonalari' },
            { key: 'contact', label: 'Aloqa va iş vaqti' },
            { key: 'staff', label: 'Xodimlar va ruxsatlar' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${
              tab === t.key
                ? 'bg-[#D4A017] text-[#0B0A09]'
                : 'border border-[#D4A017]/25 bg-[#161311] text-[#D5C6B1]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Delivery Zones */}
      {tab === 'delivery' && (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {deliveryZones.map((z) => (
              <div
                key={z.id}
                className="rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display-serif text-lg font-bold text-[#FAF6F0]">
                    {z.name_uz}
                  </h3>
                  <span className="rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                    {z.is_active ? 'Faol' : 'Öçirilgan'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#D5C6B1]">{z.fee_note_uz}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl space-y-4 rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                Yetkazib beriş qoidasi (mijozlarga körinadigan matn)
              </label>
              <input
                type="text"
                value={settings.delivery_rules_uz}
                onChange={(e) =>
                  setSettings({ ...settings, delivery_rules_uz: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-4 text-sm text-[#FAF6F0]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-full bg-[#D4A017] px-6 py-2.5 text-sm font-bold text-[#0B0A09] transition-transform active:scale-[0.97] disabled:opacity-60"
            >
              {saving ? 'Saqlanmoqda...' : 'Saqlaş'}
            </button>
          </form>
        </div>
      )}

      {/* 2. Contact & Working Hours */}
      {tab === 'contact' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-2xl space-y-4 rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                Asosiy buyurtma telefoni
              </label>
              <input
                type="text"
                value={settings.primary_phone}
                onChange={(e) => setSettings({ ...settings, primary_phone: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                Yetkazib beriş (Dastavka) telefoni
              </label>
              <input
                type="text"
                value={settings.delivery_phone}
                onChange={(e) => setSettings({ ...settings, delivery_phone: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                Qöşimça telefon 1
              </label>
              <input
                type="text"
                value={settings.additional_phone_1}
                onChange={(e) =>
                  setSettings({ ...settings, additional_phone_1: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                Qöşimça telefon 2
              </label>
              <input
                type="text"
                value={settings.additional_phone_2}
                onChange={(e) =>
                  setSettings({ ...settings, additional_phone_2: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">Manzil</label>
            <input
              type="text"
              value={settings.address_full}
              onChange={(e) => setSettings({ ...settings, address_full: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D4A017]/20 bg-[#0B0A09] p-4">
            <div>
              <p className="text-sm font-semibold text-[#FAF6F0]">Iş vaqti: Har kuni 08:30 – 22:30</p>
              <p className="text-xs text-[#D5C6B1]">Vaqt mintaqasi: Asia/Taşkent</p>
            </div>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.is_temporarily_closed}
                onChange={(e) =>
                  setSettings({ ...settings, is_temporarily_closed: e.target.checked })
                }
              />
              <span>Vaqtinçalik yopiq</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] rounded-full bg-[#D4A017] px-6 py-2.5 text-sm font-bold text-[#0B0A09] transition-transform active:scale-[0.97] disabled:opacity-60"
          >
            {saving ? 'Saqlanmoqda...' : 'Saqlaş'}
          </button>
        </form>
      )}

      {/* 3. Staff & Permissions */}
      {tab === 'staff' && (
        <div className="max-w-2xl space-y-4 rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-5 sm:p-6">
          <h3 className="font-display-serif text-lg font-bold text-[#FAF6F0]">
            Xodimlar va ruxsatlar
          </h3>
          <div className="flex flex-col gap-4 rounded-2xl border border-[#D4A017]/20 bg-[#0B0A09] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-bold text-[#FAF6F0]">
                {currentAdmin?.fullName || 'Mansurbek Yusupov'}
              </p>
              <p className="text-xs text-[#D5C6B1]">{currentAdmin?.email || 'mansurbek'}</p>
            </div>
            <div className="sm:w-56">
              <label htmlFor="staff-role-select" className="mb-1 block text-[11px] text-[#D5C6B1]">
                Rol
              </label>
              <select
                id="staff-role-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as AdminRoleId)}
                className="min-h-[44px] w-full min-w-[160px] rounded-xl border border-[#D4A017]/35 bg-[#161311] px-3 text-sm font-semibold text-[#F5C144]"
              >
                <option value="owner">Rahbar (Töliq)</option>
                <option value="operator">Operator</option>
                <option value="content_manager">Kontent menejer</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-[#D5C6B1]">
            Ommaviy röyxatdan ötiş öçirilgan. Yangi xodimlar faqat server CLI (<code>scripts/create-admin.mjs</code>) yoki Supabase Auth orqali qöşiladi.
          </p>
        </div>
      )}
    </div>
  );
}
