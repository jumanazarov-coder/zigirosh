'use client';

import React, { useMemo, useState } from 'react';
import { ImagePlus, Pencil, Plus, X } from 'lucide-react';
import type { Category, Product } from '@/types/database';
import { formatUzs } from '@/lib/format';

type TabKey = 'products' | 'drafts' | 'categories';

const PRESET_DISH_IMAGES = [
  { label: 'Ziğir oş', url: '/images/zigir-osh.webp' },
  { label: 'Devzira palov', url: '/images/devzira-palov.webp' },
  { label: 'Çust oşi', url: '/images/chust-oshi.webp' },
  { label: 'Lazer palov', url: '/images/lazer-palov.webp' },
  { label: 'Suzma palov', url: '/images/suzma-palov.webp' },
  { label: 'Aççiq oş', url: '/images/achchiq-osh.webp' },
  { label: 'Toşkent oşi', url: '/images/toshkent-oshi.webp' },
  { label: 'Töy oşi', url: '/images/toy-oshi.webp' },
  { label: 'Jizli xöroz', url: '/images/jizli-xoroz.webp' },
  { label: 'Şappik xöroz', url: '/images/shappik-xoroz.webp' },
  { label: 'Açiq-çuçuk', url: '/images/achichuk.webp' },
  { label: 'Suzma', url: '/images/suzma.webp' },
  { label: 'Tuzlamalar', url: '/images/tuzlamalar.webp' },
  { label: 'Mavsumiy salatlar', url: '/images/mavsumiy-salatlar.webp' },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Faylni öqib bölmadi.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Rasm formati notöğri.'));
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas işlamadi.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProductsAdminClient({
  initialProducts,
  initialCategories,
}: {
  initialProducts: Product[];
  initialCategories: Category[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [activeTab, setActiveTab] = useState<TabKey>('products');
  const [toast, setToast] = useState<string | null>(null);

  // Add / Edit product modal state
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCat, setFormCat] = useState(initialCategories[0]?.id || '');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formUnit, setFormUnit] = useState('1 porsiya');
  const [formImageUrl, setFormImageUrl] = useState('/images/zigir-osh.webp');
  const [saving, setSaving] = useState(false);

  // Add category
  const [newCatName, setNewCatName] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 2500);
  };

  const publishedProducts = useMemo(
    () => products.filter((p) => !p.is_draft && !p.is_candidate),
    [products]
  );

  const draftProducts = useMemo(
    () => products.filter((p) => p.is_draft || p.is_candidate),
    [products]
  );

  const patchProduct = async (id: string, patch: Partial<Product>) => {
    const prevProduct = products.find((p) => p.id === id);
    if (!prevProduct) return;

    // Optimistic UI update (0ms feedback on toggle/publish/edit)
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    showToast('Taom maʼlumoti saqlandi.');

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        throw new Error('Failed');
      }
    } catch {
      setProducts((prev) => prev.map((p) => (p.id === id ? prevProduct : p)));
      showToast('Xatolik: saqlab bölmadi, qayta urining.');
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setFormName('');
    setFormCat(categories[0]?.id || '');
    setFormDesc('');
    setFormPrice('');
    setFormUnit('1 porsiya');
    setFormImageUrl('/images/zigir-osh.webp');
  };

  const openEditModal = (p: Product) => {
    setModalMode('edit');
    setEditingId(p.id);
    setFormName(p.name_uz);
    setFormCat(p.category_id);
    setFormDesc(p.short_description_uz);
    setFormPrice(p.price_uzs ? String(p.price_uzs) : '');
    setFormUnit(p.measurement_unit_uz);
    setFormImageUrl(p.image_url || '/images/zigir-osh.webp');
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setFormImageUrl(compressed);
      showToast('Rasm tayyorlandi.');
    } catch {
      showToast('Rasmni qayta işlaşda xatolik yuz berdi.');
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const priceNum = formPrice ? Number(formPrice) : null;
      const finalImg = formImageUrl.trim() || '/images/zigir-osh.webp';

      if (modalMode === 'add') {
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category_id: formCat || categories[0]?.id,
            name_uz: formName,
            short_description_uz: formDesc,
            image_url: finalImg,
            price_uzs: priceNum,
            price_type: priceNum ? 'fixed' : 'on_request',
            price_display_uz: priceNum ? formatUzs(priceNum) : 'Buyurtma asosida',
            measurement_unit_uz: formUnit,
            online_order_enabled: Boolean(priceNum && priceNum > 0),
            is_published: true,
            is_draft: false,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.product) {
            setProducts((prev) => [...prev, data.product]);
          }
          setModalMode(null);
          showToast('Yangi taom qöşildi.');
        }
      } else if (modalMode === 'edit' && editingId) {
        const patch: Partial<Product> = {
          category_id: formCat,
          name_uz: formName.trim(),
          short_description_uz: formDesc.trim(),
          image_url: finalImg,
          price_uzs: priceNum && priceNum > 0 ? Math.round(priceNum) : null,
          price_display_uz: priceNum && priceNum > 0 ? formatUzs(priceNum) : 'Buyurtma asosida',
          measurement_unit_uz: formUnit.trim() || '1 porsiya',
          online_order_enabled: Boolean(priceNum && priceNum > 0),
        };
        await patchProduct(editingId, patch);
        setModalMode(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'category', name_uz: newCatName.trim() }),
    });
    if (res.ok) {
      setCategories((prev) => [
        ...prev,
        {
          id: `cat-${Date.now()}`,
          slug: newCatName.toLowerCase(),
          name_uz: newCatName.trim(),
          description_uz: null,
          category_note_uz: null,
          display_order: prev.length + 1,
          is_active: true,
        },
      ]);
      setNewCatName('');
      showToast('Kategoriya qöşildi.');
    }
  };

  const renderProductList = (list: Product[]) => (
    <div className="space-y-3">
      {list.length === 0 ? (
        <div className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-8 text-center text-sm text-[#D5C6B1]">
          Bu bölimda taomlar yöq.
        </div>
      ) : (
        list.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D4A017]/25 bg-[#161311] p-4 md:flex-row md:items-center"
          >
            {/* Thumbnail + Info */}
            <div className="flex items-center gap-3.5">
              <img
                src={p.image_url || '/images/zigir-osh.webp'}
                alt={p.name_uz}
                loading="eager"
                decoding="sync"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallback) {
                    target.dataset.fallback = '1';
                    target.src = '/images/zigir-osh.webp';
                  }
                }}
                className="h-16 w-16 shrink-0 rounded-xl border border-[#D4A017]/25 object-cover"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display-serif text-base font-bold text-[#FAF6F0] sm:text-lg">
                    {p.name_uz}
                  </h3>
                  {(p.is_draft || p.is_candidate) && (
                    <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      Qoralama
                    </span>
                  )}
                  {!p.is_published && !p.is_draft && !p.is_candidate && (
                    <span className="rounded-full bg-zinc-700 px-2.5 py-0.5 text-xs text-zinc-200">
                      Yashirilgan
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#D5C6B1]">
                  {p.category_name_uz || 'Kategoriya'} • {p.measurement_unit_uz} •{' '}
                  <span className="font-bold text-[#F5C144]">
                    {p.price_uzs ? formatUzs(p.price_uzs) : p.price_display_uz || 'Buyurtma asosida'}
                  </span>
                </p>
              </div>
            </div>

            {/* 1-Click Toggle & Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                role="switch"
                aria-checked={p.is_available}
                onClick={() => patchProduct(p.id, { is_available: !p.is_available })}
                className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-bold transition-transform active:scale-[0.97] ${
                  p.is_available
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                }`}
              >
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full ${
                    p.is_available ? 'bg-emerald-400' : 'bg-rose-400'
                  }`}
                />
                <span>{p.is_available ? 'Mavjud' : 'Tugadi'}</span>
              </button>

              <button
                type="button"
                onClick={() => openEditModal(p)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#D4A017]/15 px-4 py-2 text-xs font-bold text-[#F5C144] hover:bg-[#D4A017]/25"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Tahrirlaş</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  patchProduct(p.id, {
                    is_published: !p.is_published,
                    is_draft: p.is_published,
                  })
                }
                className="min-h-[44px] rounded-full border border-[#D4A017]/30 px-4 py-2 text-xs font-semibold text-[#FAF6F0] hover:border-[#D4A017]"
              >
                {p.is_published ? 'Qoralamaga oliş' : 'Çop etiş'}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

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

      {/* Header + Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${
              activeTab === 'products'
                ? 'bg-[#D4A017] text-[#0B0A09]'
                : 'border border-[#D4A017]/25 bg-[#161311] text-[#D5C6B1]'
            }`}
          >
            Taomlar ({publishedProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('drafts')}
            className={`min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${
              activeTab === 'drafts'
                ? 'bg-[#D4A017] text-[#0B0A09]'
                : 'border border-[#D4A017]/25 bg-[#161311] text-[#D5C6B1]'
            }`}
          >
            Qoralama ({draftProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`min-h-[44px] shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${
              activeTab === 'categories'
                ? 'bg-[#D4A017] text-[#0B0A09]'
                : 'border border-[#D4A017]/25 bg-[#161311] text-[#D5C6B1]'
            }`}
          >
            Kategoriyalar ({categories.length})
          </button>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D4A017] px-5 py-2.5 text-sm font-bold text-[#0B0A09] hover:bg-[#F5C144]"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi taom</span>
        </button>
      </div>

      {activeTab === 'products' && renderProductList(publishedProducts)}
      {activeTab === 'drafts' && renderProductList(draftProducts)}

      {activeTab === 'categories' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateCategory} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Yangi kategoriya nomi..."
              className="min-h-[44px] flex-1 rounded-xl border border-[#D4A017]/30 bg-[#161311] px-4 text-sm text-[#FAF6F0]"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#D4A017] px-6 text-sm font-bold text-[#0B0A09]"
            >
              Qöşiş
            </button>
          </form>

          <div className="space-y-2.5">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-4"
              >
                <div>
                  <p className="font-semibold text-[#FAF6F0]">{c.name_uz}</p>
                  {c.description_uz && <p className="text-xs text-[#D5C6B1]">{c.description_uz}</p>}
                </div>
                <span className="text-xs font-semibold text-[#D4A017]">
                  Tartib: {c.display_order}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal with Image Upload */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalMode(null)}
        >
          <form
            onSubmit={handleSaveModal}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-3.5 overflow-y-auto rounded-3xl border border-[#D4A017]/35 bg-[#161311] p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display-serif text-xl font-bold text-[#FAF6F0]">
                {modalMode === 'add' ? 'Yangi taom qöşiş' : 'Taomni tahrirlaş'}
              </h2>
              <button
                type="button"
                aria-label="Yopiş"
                onClick={() => setModalMode(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A017]/30 text-[#D5C6B1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Image Upload & Live Preview */}
            <div className="rounded-2xl border border-[#D4A017]/25 bg-[#0B0A09] p-3.5">
              <span className="mb-2 block text-xs font-semibold text-[#D5C6B1]">Rasm</span>
              <div className="flex items-center gap-3.5">
                <img
                  src={formImageUrl || '/images/zigir-osh.webp'}
                  alt="Taom rasmi"
                  className="h-20 w-24 shrink-0 rounded-xl border border-[#D4A017]/30 object-cover"
                />
                <div className="flex flex-1 flex-col gap-2">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D4A017]/40 bg-[#161311] px-3 text-xs font-bold text-[#F5C144] hover:border-[#D4A017]">
                    <ImagePlus className="h-4 w-4" />
                    <span>Qurilmadan rasm yuklaş</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Yoki rasm havolasi (URL)..."
                    value={formImageUrl.startsWith('data:') ? '' : formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-[#D4A017]/25 bg-[#161311] px-3 text-xs text-[#FAF6F0]"
                  />
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
                {PRESET_DISH_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setFormImageUrl(preset.url)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] ${
                      formImageUrl === preset.url
                        ? 'border-[#D4A017] bg-[#D4A017]/20 text-[#F5C144]'
                        : 'border-[#D4A017]/20 text-[#D5C6B1]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              required
              placeholder="Taom nomi *"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
            />
            <select
              value={formCat}
              onChange={(e) => setFormCat(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_uz}
                </option>
              ))}
            </select>
            <textarea
              required
              rows={2}
              placeholder="Qisqa tavsif *"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] p-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Narxi (söm)"
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Ölçov birligi"
                value={formUnit}
                onChange={(e) => setFormUnit(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="min-h-[44px] rounded-full border border-[#D4A017]/30 px-5 py-2 text-xs font-semibold"
              >
                Bekor qiliş
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-full bg-[#D4A017] px-5 py-2 text-xs font-bold text-[#0B0A09] disabled:opacity-60"
              >
                {saving ? 'Saqlanmoqda...' : 'Saqlaş'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
