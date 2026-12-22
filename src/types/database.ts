export type PriceType =
  | 'fixed'
  | 'variant'
  | 'on_request'
  | 'negotiated'
  | 'estimated_range';

export type ImageSourceType =
  | 'original_photo'
  | 'generated_illustration'
  | 'licensed_stock'
  | 'temporary_placeholder';

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'delivering'
  | 'completed'
  | 'cancelled';

export type DeliveryMethod = 'pickup' | 'delivery';

export type AdminRoleId = 'owner' | 'operator' | 'content_manager';

export interface BusinessSettings {
  id: number;
  business_name: string;
  founder_name: string;
  founder_title: string;
  founder_bio: string;
  founder_image_url: string | null;
  logo_url: string | null;
  slogan: string;
  secondary_slogans: string[];
  description: string;
  country: string;
  region: string;
  locality: string;
  address_full: string;
  landmark: string;
  alternative_landmark: string | null;
  timezone: string;
  primary_phone: string;
  delivery_phone: string;
  additional_phone_1: string;
  additional_phone_2: string;
  reservation_phone: string;
  yandex_maps_url: string;
  google_maps_url: string;
  instagram_main_url: string;
  instagram_main_handle: string;
  instagram_followers_display: string;
  instagram_posts_count: number;
  instagram_chef_url: string;
  instagram_chef_handle: string;
  yandex_rating_display: string;
  standard_prep_minutes: number;
  delivery_rules_uz: string;
  payment_methods: string[];
  hero_image_url: string | null;
  signature_image_url: string | null;
  ceremony_image_url: string | null;
  reservation_image_url: string | null;
  final_cta_image_url: string | null;
  ga4_measurement_id: string | null;
  meta_pixel_id: string | null;
  analytics_enabled: boolean;
  is_temporarily_closed: boolean;
  temporary_closure_note_uz: string | null;
  last_order_cutoff_minutes: number;
  updated_at: string;
}

export interface BusinessHours {
  id: number;
  day_of_week: number;
  day_name_uz: string;
  open_time: string;
  close_time: string;
  lunch_break_start: string | null;
  lunch_break_end: string | null;
  is_closed: boolean;
}

export interface BusinessException {
  id: string;
  exception_date: string;
  title_uz: string;
  is_closed: boolean;
  open_time: string | null;
  close_time: string | null;
  note_uz: string | null;
}

export interface Category {
  id: string;
  slug: string;
  name_uz: string;
  description_uz: string | null;
  category_note_uz: string | null;
  display_order: number;
  is_active: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  label_uz: string;
  unit_uz: string;
  price_uzs: number | null;
  price_display_uz: string | null;
  servings_count: number | null;
  online_order_enabled: boolean;
  is_available: boolean;
  is_default: boolean;
  display_order: number;
}

export interface Product {
  id: string;
  category_id: string;
  slug: string;
  name_uz: string;
  alternative_names: string[];
  short_description_uz: string;
  full_description_uz: string | null;
  ingredients_uz: string[];
  image_url: string;
  image_source_type: ImageSourceType;
  price_uzs: number | null;
  price_type: PriceType;
  price_display_uz: string | null;
  measurement_unit_uz: string;
  servings_count: number | null;
  min_order_qty: number;
  qty_step: number;
  prep_time_minutes: number | null;
  is_available: boolean;
  is_featured: boolean;
  promo_badge_uz: string | null;
  promo_badge_expires_at: string | null;
  online_order_enabled: boolean;
  phone_order_enabled: boolean;
  is_published: boolean;
  is_draft: boolean;
  is_candidate: boolean;
  display_order: number;
  variants?: ProductVariant[];
  category_name_uz?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  product_name_snapshot: string;
  variant_label_snapshot: string | null;
  unit_snapshot: string;
  unit_price_uzs_snapshot: number;
  quantity: number;
  line_total_uzs: number;
}

export interface OrderStatusHistoryItem {
  id: string;
  order_id: string;
  status: OrderStatus;
  note_uz: string | null;
  changed_by: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_ref: string;
  tracking_token: string;
  idempotency_key: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_method: DeliveryMethod;
  delivery_address: string | null;
  landmark: string | null;
  requested_time_type: 'asap' | 'scheduled';
  requested_time_value: string | null;
  customer_note: string | null;
  admin_note: string | null;
  subtotal_uzs: number;
  delivery_fee_uzs: number;
  collected_amount_uzs: number;
  is_paid: boolean;
  payment_method: string;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  history?: OrderStatusHistoryItem[];
}

export interface CeremonyInquiry {
  id: string;
  customer_name: string;
  customer_phone: string;
  event_date: string;
  guest_count: number;
  note: string | null;
  status: 'new' | 'contacted' | 'confirmed' | 'archived';
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeliveryZone {
  id: string;
  name_uz: string;
  estimated_minutes: number | null;
  fee_uzs: number | null;
  fee_note_uz: string;
  is_active: boolean;
  display_order: number;
}

export interface GalleryAsset {
  id: string;
  title_uz: string;
  caption_uz: string | null;
  media_type: 'image' | 'video';
  media_url: string;
  poster_url: string | null;
  source_type: ImageSourceType;
  aspect_ratio: string;
  is_published: boolean;
  display_order: number;
}

export interface Testimonial {
  id: string;
  author_label_uz: string;
  quote_uz: string;
  source_label_uz: string;
  is_approved: boolean;
  display_order: number;
}

export interface FaqItem {
  id: string;
  question_uz: string;
  answer_uz: string;
  is_published: boolean;
  display_order: number;
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role_id: AdminRoleId;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_email: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string | null;
  nameUz: string;
  variantLabelUz: string | null;
  unitUz: string;
  unitPriceUzs: number;
  quantity: number;
  imageUrl: string;
}
