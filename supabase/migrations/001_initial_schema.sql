-- ============================================================================
-- URGANCH ZIG'IR OSHI MARKAZI — PRODUCTION POSTGRESQL / SUPABASE SCHEMA
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ADMIN ROLES & PROFILES
CREATE TABLE IF NOT EXISTS admin_roles (
  id TEXT PRIMARY KEY, -- 'owner' | 'operator' | 'content_manager'
  name_uz TEXT NOT NULL,
  description_uz TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE, -- Maps to auth.users(id) in Supabase
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role_id TEXT NOT NULL REFERENCES admin_roles(id),
  password_hash TEXT, -- Used only in local fallback auth mode; NULL in Supabase Auth
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BUSINESS SETTINGS, HOURS & EXCEPTIONS
CREATE TABLE IF NOT EXISTS business_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL,
  founder_name TEXT NOT NULL,
  founder_title TEXT NOT NULL,
  founder_bio TEXT NOT NULL,
  founder_image_url TEXT,
  logo_url TEXT,
  slogan TEXT NOT NULL,
  secondary_slogans JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'O‘zbekiston',
  region TEXT NOT NULL DEFAULT 'Xorazm viloyati',
  locality TEXT NOT NULL DEFAULT 'Urganch',
  address_full TEXT NOT NULL,
  landmark TEXT NOT NULL,
  alternative_landmark TEXT,
  timezone TEXT NOT NULL DEFAULT 'Asia/Tashkent',
  primary_phone TEXT NOT NULL,
  delivery_phone TEXT NOT NULL,
  additional_phone_1 TEXT NOT NULL,
  additional_phone_2 TEXT NOT NULL,
  reservation_phone TEXT NOT NULL,
  yandex_maps_url TEXT NOT NULL,
  google_maps_url TEXT NOT NULL,
  instagram_main_url TEXT NOT NULL,
  instagram_main_handle TEXT NOT NULL,
  instagram_followers_display TEXT NOT NULL,
  instagram_posts_count INTEGER NOT NULL DEFAULT 1346,
  instagram_chef_url TEXT NOT NULL,
  instagram_chef_handle TEXT NOT NULL,
  yandex_rating_display TEXT NOT NULL DEFAULT '4,3 / 5',
  standard_prep_minutes INTEGER NOT NULL DEFAULT 40,
  delivery_rules_uz TEXT NOT NULL,
  payment_methods JSONB NOT NULL DEFAULT '["operator_confirmation"]'::jsonb,
  hero_image_url TEXT,
  signature_image_url TEXT,
  ceremony_image_url TEXT,
  reservation_image_url TEXT,
  final_cta_image_url TEXT,
  ga4_measurement_id TEXT,
  meta_pixel_id TEXT,
  analytics_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  is_temporarily_closed BOOLEAN NOT NULL DEFAULT FALSE,
  temporary_closure_note_uz TEXT,
  last_order_cutoff_minutes INTEGER NOT NULL DEFAULT 30,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_hours (
  id SERIAL PRIMARY KEY,
  day_of_week INTEGER NOT NULL UNIQUE CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday..6=Saturday
  day_name_uz TEXT NOT NULL,
  open_time TEXT NOT NULL DEFAULT '08:30',
  close_time TEXT NOT NULL DEFAULT '22:30',
  lunch_break_start TEXT,
  lunch_break_end TEXT,
  is_closed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS business_exceptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exception_date DATE NOT NULL UNIQUE,
  title_uz TEXT NOT NULL,
  is_closed BOOLEAN NOT NULL DEFAULT TRUE,
  open_time TEXT,
  close_time TEXT,
  note_uz TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. CATEGORIES, PRODUCTS, VARIANTS & IMAGES
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_uz TEXT NOT NULL,
  description_uz TEXT,
  category_note_uz TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL UNIQUE,
  name_uz TEXT NOT NULL,
  alternative_names JSONB NOT NULL DEFAULT '[]'::jsonb,
  short_description_uz TEXT NOT NULL,
  full_description_uz TEXT,
  ingredients_uz JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT NOT NULL,
  image_source_type TEXT NOT NULL DEFAULT 'generated_illustration'
    CHECK (image_source_type IN ('original_photo', 'generated_illustration', 'licensed_stock', 'temporary_placeholder')),
  price_uzs INTEGER CHECK (price_uzs IS NULL OR price_uzs > 0),
  price_type TEXT NOT NULL DEFAULT 'fixed'
    CHECK (price_type IN ('fixed', 'variant', 'on_request', 'negotiated', 'estimated_range')),
  price_display_uz TEXT,
  measurement_unit_uz TEXT NOT NULL DEFAULT '1 porsiya',
  servings_count INTEGER,
  min_order_qty NUMERIC(10, 3) NOT NULL DEFAULT 1,
  qty_step NUMERIC(10, 3) NOT NULL DEFAULT 1,
  prep_time_minutes INTEGER DEFAULT 40,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  promo_badge_uz TEXT,
  promo_badge_expires_at TIMESTAMPTZ,
  online_order_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  phone_order_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_draft BOOLEAN NOT NULL DEFAULT FALSE,
  is_candidate BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label_uz TEXT NOT NULL,
  unit_uz TEXT NOT NULL,
  price_uzs INTEGER CHECK (price_uzs IS NULL OR price_uzs > 0),
  price_display_uz TEXT,
  servings_count INTEGER,
  online_order_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_uz TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'generated_illustration',
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. DELIVERY ZONES
CREATE TABLE IF NOT EXISTS delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_uz TEXT NOT NULL,
  estimated_minutes INTEGER,
  fee_uzs INTEGER,
  fee_note_uz TEXT NOT NULL DEFAULT 'Yetkazib berish narxi operator bilan kelishiladi.',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0
);

-- 5. ORDERS, ITEMS & STATUS HISTORY
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT NOT NULL UNIQUE,
  tracking_token TEXT NOT NULL UNIQUE,
  idempotency_key TEXT UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_method TEXT NOT NULL CHECK (delivery_method IN ('pickup', 'delivery')),
  delivery_address TEXT,
  landmark TEXT,
  requested_time_type TEXT NOT NULL DEFAULT 'asap' CHECK (requested_time_type IN ('asap', 'scheduled')),
  requested_time_value TEXT,
  customer_note TEXT,
  admin_note TEXT,
  subtotal_uzs INTEGER NOT NULL CHECK (subtotal_uzs > 0),
  delivery_fee_uzs INTEGER NOT NULL DEFAULT 0 CHECK (delivery_fee_uzs >= 0),
  collected_amount_uzs INTEGER NOT NULL DEFAULT 0 CHECK (collected_amount_uzs >= 0),
  is_paid BOOLEAN NOT NULL DEFAULT FALSE,
  payment_method TEXT NOT NULL DEFAULT 'operator_confirmation',
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'confirmed', 'preparing', 'ready', 'delivering', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name_snapshot TEXT NOT NULL,
  variant_label_snapshot TEXT,
  unit_snapshot TEXT NOT NULL,
  unit_price_uzs_snapshot INTEGER NOT NULL CHECK (unit_price_uzs_snapshot > 0),
  quantity NUMERIC(10, 3) NOT NULL CHECK (quantity > 0),
  line_total_uzs INTEGER NOT NULL CHECK (line_total_uzs > 0)
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note_uz TEXT,
  changed_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. CEREMONY INQUIRIES
CREATE TABLE IF NOT EXISTS ceremony_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  event_date TEXT NOT NULL,
  guest_count INTEGER NOT NULL CHECK (guest_count > 0),
  note TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'confirmed', 'archived')),
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. GALLERY, TESTIMONIALS, FAQ, MEDIA ASSETS
CREATE TABLE IF NOT EXISTS gallery_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_uz TEXT NOT NULL,
  caption_uz TEXT,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  media_url TEXT NOT NULL,
  poster_url TEXT,
  source_type TEXT NOT NULL DEFAULT 'generated_illustration',
  aspect_ratio TEXT NOT NULL DEFAULT 'landscape',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_label_uz TEXT NOT NULL DEFAULT 'Mijoz fikri',
  quote_uz TEXT NOT NULL,
  source_label_uz TEXT NOT NULL DEFAULT 'Mijoz fikri',
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faq_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_uz TEXT NOT NULL,
  answer_uz TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'original_photo',
  alt_uz TEXT,
  uploaded_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. NOTIFICATION JOBS & ADMIN AUDIT LOGS
CREATE TABLE IF NOT EXISTS notification_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel TEXT NOT NULL DEFAULT 'telegram',
  event_type TEXT NOT NULL,
  reference_id UUID NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'skipped')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  telegram_message_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published ON products(is_published, is_draft, display_order);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_tracking_token ON orders(tracking_token);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_notification_jobs_status ON notification_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON admin_audit_logs(created_at DESC);

-- ROW LEVEL SECURITY
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE ceremony_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies (safe non-sensitive catalog & business info only)
CREATE POLICY "Public read business_settings" ON business_settings FOR SELECT USING (true);
CREATE POLICY "Public read business_hours" ON business_hours FOR SELECT USING (true);
CREATE POLICY "Public read business_exceptions" ON business_exceptions FOR SELECT USING (true);
CREATE POLICY "Public read active categories" ON categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public read published products" ON products FOR SELECT USING (is_published = true AND is_draft = false);
CREATE POLICY "Public read product_variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Public read product_images" ON product_images FOR SELECT USING (true);
CREATE POLICY "Public read gallery" ON gallery_assets FOR SELECT USING (is_published = true);
CREATE POLICY "Public read approved testimonials" ON testimonials FOR SELECT USING (is_approved = true);
CREATE POLICY "Public read published faq" ON faq_items FOR SELECT USING (is_published = true);
CREATE POLICY "Public read active delivery zones" ON delivery_zones FOR SELECT USING (is_active = true);

-- Note: orders, order_items, ceremony_inquiries, admin_*, notification_jobs, admin_audit_logs
-- have NO public SELECT policies; all access goes through authenticated server-side API routes
-- or secure tracking token queries on the server using the service role.
