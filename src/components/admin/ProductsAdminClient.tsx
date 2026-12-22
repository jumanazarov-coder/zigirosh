'use client';

import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { Category, Product } from '@/types/database';
import { formatUzs } from '@/lib/format';

type TabKey = 'products' | 'drafts' | 'categories';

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

  // Add product modal
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState(initialCategories[0]?.id || '');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newUnit, setNewUnit] = useState('1 porsiya');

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
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      showToast('Taom ma’lumoti saqlandi.');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = newPrice ? Number(newPrice) : null;
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category_id: newCat || categories[0]?.id,
        name_uz: newName,
        short_description_uz: newDesc,
        image_url: '/images/zigir-osh.jpg',
        price_uzs: priceNum,
        price_type: priceNum ? 'fixed' : 'on_request',
        price_display_uz: priceNum ? formatUzs(priceNum) : 'Buyurtma asosida',
        measurement_unit_uz: newUnit,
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
      setShowAdd(false);
      setNewName('');
      setNewDesc('');
      setNewPrice('');
      showToast('Yangi taom qo‘shildi.');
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
      showToast('Kategoriya qo‘shildi.');
    }
  };

  const renderProductList = (list: Product[]) => (
    <div className="space-y-3">
      {list.length === 0 ? (
        <div className="rounded-2xl border border-[#D4A017]/20 bg-[#161311] p-8 text-center text-sm text-[#D5C6B1]">
          Bu bo‘limda taomlar yo‘q.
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
                src={p.image_url || '/images/zigir-osh.jpg'}
                alt={p.name_uz}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallback) {
                    target.dataset.fallback = '1';
                    target.src = '/images/zigir-osh.jpg';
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
              {/* 1-Click Stock Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={p.is_available}
                onClick={() => patchProduct(p.id, { is_available: !p.is_available })}
                className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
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
                onClick={() =>
                  patchProduct(p.id, {
                    is_published: !p.is_published,
                    is_draft: p.is_published,
                  })
                }
                className="min-h-[44px] rounded-full border border-[#D4A017]/30 px-4 py-2 text-xs font-semibold text-[#FAF6F0] hover:border-[#D4A017]"
              >
                {p.is_published ? 'Qoralamaga olish' : 'Chop etish'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const input = prompt(
                    `"${p.name_uz}" uchun yangi narx (so‘mda, faqat raqam):`,
                    p.price_uzs ? String(p.price_uzs) : ''
                  );
                  if (input === null) return;
                  const num = Number(input);
                  if (num > 0) {
                    patchProduct(p.id, {
                      price_uzs: Math.round(num),
                      price_display_uz: formatUzs(num),
                    });
                  }
                }}
                className="min-h-[44px] rounded-full bg-[#D4A017]/15 px-4 py-2 text-xs font-bold text-[#F5C144] hover:bg-[#D4A017]/25"
              >
                Narxni tahrirlash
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
          onClick={() => setShowAdd(true)}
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
              Qo‘shish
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

      {/* Add Product Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleCreateProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-3xl border border-[#D4A017]/35 bg-[#161311] p-6"
          >
            <h2 className="font-display-serif text-xl font-bold">Yangi taom qo‘shish</h2>
            <input
              type="text"
              required
              placeholder="Taom nomi *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
            />
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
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
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] p-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Narxi (so‘m)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
              <input
                type="text"
                placeholder="O‘lchov birligi"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="min-h-[44px] rounded-full border border-[#D4A017]/30 px-5 py-2 text-xs font-semibold"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-full bg-[#D4A017] px-5 py-2 text-xs font-bold text-[#0B0A09]"
              >
                Saqlash
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
