'use client';

export type AnalyticsEventName =
  | 'hero_order_click'
  | 'menu_view'
  | 'category_view'
  | 'product_view'
  | 'phone_click'
  | 'delivery_click'
  | 'reservation_click'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'begin_checkout'
  | 'order_submitted'
  | 'order_confirmed'
  | 'order_completed'
  | 'ceremony_inquiry'
  | 'directions_click'
  | 'instagram_business_click'
  | 'instagram_owner_click'
  | 'gallery_view'
  | 'faq_open';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(event: AnalyticsEventName, params?: Record<string, string | number | boolean>) {
  if (typeof window === 'undefined') return;
  // Only fire if GA4 or Meta Pixel is actively loaded & configured
  if (typeof window.gtag === 'function') {
    window.gtag('event', event, params || {});
  }
  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', event, params || {});
  }
}
