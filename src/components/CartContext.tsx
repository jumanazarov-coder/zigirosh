'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '@/types/database';
import { trackEvent } from '@/lib/analytics';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, 'key'>) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  syncWithCatalog: (products: Product[]) => void;
  subtotalUzs: number;
  totalItemsCount: number;
  toastMessage: string | null;
  priceNotice: string | null;
  dismissPriceNotice: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'zigir_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [priceNotice, setPriceNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed.filter((it) => it.unitPriceUzs > 0 && it.quantity > 0));
        }
      }
    } catch {
      // ignore invalid storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota
    }
  }, [items, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 2600);
  }, []);

  const addItem = useCallback(
    (newItem: Omit<CartItem, 'key'>) => {
      if (!newItem.unitPriceUzs || newItem.unitPriceUzs <= 0) return;
      const key = `${newItem.productId}:${newItem.variantId || 'base'}`;
      setItems((prev) => {
        const idx = prev.findIndex((it) => it.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + newItem.quantity };
          return next;
        }
        return [...prev, { ...newItem, key }];
      });
      trackEvent('add_to_cart', { product: newItem.nameUz, qty: newItem.quantity });
      showToast('Taom savatga qo‘shildi.');
    },
    [showToast]
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => {
      const found = prev.find((it) => it.key === key);
      if (found) {
        trackEvent('remove_from_cart', { product: found.nameUz });
      }
      return prev.filter((it) => it.key !== key);
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((it) => it.key !== key));
      return;
    }
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, quantity } : it)));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const syncWithCatalog = useCallback((products: Product[]) => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    setItems((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      let removedUnavailable = false;
      const next: CartItem[] = [];

      for (const item of prev) {
        const p = productMap.get(item.productId);
        if (!p || !p.is_available || !p.is_published || p.is_draft) {
          removedUnavailable = true;
          changed = true;
          continue;
        }
        let livePrice: number | null = null;
        if (item.variantId) {
          const v = p.variants?.find((vr) => vr.id === item.variantId);
          if (v && v.is_available && v.online_order_enabled && v.price_uzs) {
            livePrice = v.price_uzs;
          }
        } else if (p.online_order_enabled && p.price_uzs) {
          livePrice = p.price_uzs;
        }

        if (!livePrice) {
          removedUnavailable = true;
          changed = true;
          continue;
        }

        if (livePrice !== item.unitPriceUzs) {
          changed = true;
          next.push({ ...item, unitPriceUzs: livePrice, nameUz: p.name_uz });
        } else {
          next.push(item);
        }
      }

      if (removedUnavailable) {
        setPriceNotice('Ayrim taomlar mavjudligi yoki narxi yangilanganligi sababli savatingiz yangilandi.');
      } else if (changed) {
        setPriceNotice('Taom narxi yangilandi — savatingizdagi narxlar avtomatik moslashtirildi.');
      }
      return changed ? next : prev;
    });
  }, []);

  const subtotalUzs = useMemo(
    () => items.reduce((sum, it) => sum + it.unitPriceUzs * it.quantity, 0),
    [items]
  );

  const totalItemsCount = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      syncWithCatalog,
      subtotalUzs,
      totalItemsCount,
      toastMessage,
      priceNotice,
      dismissPriceNotice: () => setPriceNotice(null),
    }),
    [items, isOpen, addItem, removeItem, updateQuantity, clearCart, syncWithCatalog, subtotalUzs, totalItemsCount, toastMessage, priceNotice]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
