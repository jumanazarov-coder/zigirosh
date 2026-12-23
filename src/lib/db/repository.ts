import crypto from 'node:crypto';
import type {
  AdminAuditLog,
  AdminProfile,
  BusinessException,
  BusinessHours,
  BusinessSettings,
  Category,
  CeremonyInquiry,
  DeliveryMethod,
  DeliveryZone,
  FaqItem,
  GalleryAsset,
  Order,
  OrderItem,
  OrderStatus,
  OrderStatusHistoryItem,
  Product,
  ProductVariant,
  Testimonial,
} from '@/types/database';
import { formatUzs } from '@/lib/format';
import { getSqliteDb, tryGetSqliteDb } from './sqlite';
import { FALLBACK_PUBLIC_DATA, memoryCeremoniesStore, memoryOrdersStore } from './memory-fallback';
import { getSupabaseAdminClient, isSupabaseConfigured } from './supabase';

export function getDatabaseStatus() {
  if (isSupabaseConfigured()) {
    return {
      mode: 'supabase' as const,
      connected: true,
      labelUz: 'Supabase PostgreSQL ulangan (Ishlab chiqarish rejimi)',
    };
  }
  return {
    mode: 'sqlite_preview' as const,
    connected: true,
    labelUz: 'Mahalliy SQLite köriş bazasi (.data/zigir-preview.db — Supabase sozlanmagan)',
  };
}

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function mapProductRow(row: Record<string, unknown>, variants: ProductVariant[] = [], categoryName?: string): Product {
  return {
    id: String(row.id),
    category_id: String(row.category_id),
    slug: String(row.slug),
    name_uz: String(row.name_uz),
    alternative_names: parseJsonField<string[]>(row.alternative_names, []),
    short_description_uz: String(row.short_description_uz),
    full_description_uz: row.full_description_uz ? String(row.full_description_uz) : null,
    ingredients_uz: parseJsonField<string[]>(row.ingredients_uz, []),
    image_url: String(row.image_url),
    image_source_type: String(row.image_source_type) as Product['image_source_type'],
    price_uzs: row.price_uzs !== null && row.price_uzs !== undefined ? Number(row.price_uzs) : null,
    price_type: String(row.price_type) as Product['price_type'],
    price_display_uz: row.price_display_uz ? String(row.price_display_uz) : null,
    measurement_unit_uz: String(row.measurement_unit_uz),
    servings_count: row.servings_count !== null && row.servings_count !== undefined ? Number(row.servings_count) : null,
    min_order_qty: Number(row.min_order_qty ?? 1),
    qty_step: Number(row.qty_step ?? 1),
    prep_time_minutes: row.prep_time_minutes !== null && row.prep_time_minutes !== undefined ? Number(row.prep_time_minutes) : null,
    is_available: Boolean(row.is_available),
    is_featured: Boolean(row.is_featured),
    promo_badge_uz: row.promo_badge_uz ? String(row.promo_badge_uz) : null,
    promo_badge_expires_at: row.promo_badge_expires_at ? String(row.promo_badge_expires_at) : null,
    online_order_enabled: Boolean(row.online_order_enabled),
    phone_order_enabled: Boolean(row.phone_order_enabled),
    is_published: Boolean(row.is_published),
    is_draft: Boolean(row.is_draft),
    is_candidate: Boolean(row.is_candidate),
    display_order: Number(row.display_order ?? 0),
    variants,
    category_name_uz: categoryName,
  };
}

function mapVariantRow(row: Record<string, unknown>): ProductVariant {
  return {
    id: String(row.id),
    product_id: String(row.product_id),
    label_uz: String(row.label_uz),
    unit_uz: String(row.unit_uz),
    price_uzs: row.price_uzs !== null && row.price_uzs !== undefined ? Number(row.price_uzs) : null,
    price_display_uz: row.price_display_uz ? String(row.price_display_uz) : null,
    servings_count: row.servings_count !== null && row.servings_count !== undefined ? Number(row.servings_count) : null,
    online_order_enabled: Boolean(row.online_order_enabled),
    is_available: Boolean(row.is_available),
    is_default: Boolean(row.is_default),
    display_order: Number(row.display_order ?? 0),
  };
}

function mapBusinessSettings(row: Record<string, unknown>): BusinessSettings {
  return {
    id: Number(row.id),
    business_name: String(row.business_name),
    founder_name: String(row.founder_name),
    founder_title: String(row.founder_title),
    founder_bio: String(row.founder_bio),
    founder_image_url: row.founder_image_url ? String(row.founder_image_url) : null,
    logo_url: row.logo_url ? String(row.logo_url) : null,
    slogan: String(row.slogan),
    secondary_slogans: parseJsonField<string[]>(row.secondary_slogans, []),
    description: String(row.description),
    country: String(row.country),
    region: String(row.region),
    locality: String(row.locality),
    address_full: String(row.address_full),
    landmark: String(row.landmark),
    alternative_landmark: row.alternative_landmark ? String(row.alternative_landmark) : null,
    timezone: String(row.timezone),
    primary_phone: String(row.primary_phone),
    delivery_phone: String(row.delivery_phone),
    additional_phone_1: String(row.additional_phone_1),
    additional_phone_2: String(row.additional_phone_2),
    reservation_phone: String(row.reservation_phone),
    yandex_maps_url: String(row.yandex_maps_url),
    google_maps_url: String(row.google_maps_url),
    instagram_main_url: String(row.instagram_main_url),
    instagram_main_handle: String(row.instagram_main_handle),
    instagram_followers_display: String(row.instagram_followers_display),
    instagram_posts_count: Number(row.instagram_posts_count ?? 1346),
    instagram_chef_url: String(row.instagram_chef_url),
    instagram_chef_handle: String(row.instagram_chef_handle),
    yandex_rating_display: String(row.yandex_rating_display ?? '4,3 / 5'),
    standard_prep_minutes: Number(row.standard_prep_minutes ?? 40),
    delivery_rules_uz: String(row.delivery_rules_uz),
    payment_methods: parseJsonField<string[]>(row.payment_methods, ['operator_confirmation']),
    hero_image_url: row.hero_image_url ? String(row.hero_image_url) : null,
    signature_image_url: row.signature_image_url ? String(row.signature_image_url) : null,
    ceremony_image_url: row.ceremony_image_url ? String(row.ceremony_image_url) : null,
    reservation_image_url: row.reservation_image_url ? String(row.reservation_image_url) : null,
    final_cta_image_url: row.final_cta_image_url ? String(row.final_cta_image_url) : null,
    ga4_measurement_id: row.ga4_measurement_id ? String(row.ga4_measurement_id) : null,
    meta_pixel_id: row.meta_pixel_id ? String(row.meta_pixel_id) : null,
    analytics_enabled: Boolean(row.analytics_enabled),
    is_temporarily_closed: Boolean(row.is_temporarily_closed),
    temporary_closure_note_uz: row.temporary_closure_note_uz ? String(row.temporary_closure_note_uz) : null,
    last_order_cutoff_minutes: Number(row.last_order_cutoff_minutes ?? 30),
    updated_at: String(row.updated_at),
  };
}

export async function getAdminSettingsData(): Promise<{
  settings: BusinessSettings;
  deliveryZones: DeliveryZone[];
}> {
  try {
    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdminClient();
      const [{ data: settingsRow }, { data: zoneRows }] = await Promise.all([
        sb.from('business_settings').select('*').eq('id', 1).single(),
        sb.from('delivery_zones').select('*').eq('is_active', true).order('display_order'),
      ]);
      return {
        settings: mapBusinessSettings(settingsRow as Record<string, unknown>),
        deliveryZones: (zoneRows || []) as DeliveryZone[],
      };
    }
    const db = tryGetSqliteDb();
    if (!db) {
      return {
        settings: FALLBACK_PUBLIC_DATA.settings,
        deliveryZones: FALLBACK_PUBLIC_DATA.deliveryZones,
      };
    }
    const settingsRow = db.prepare('SELECT * FROM business_settings WHERE id = 1').get() as Record<string, unknown>;
    const zoneRows = db.prepare('SELECT * FROM delivery_zones WHERE is_active = 1 ORDER BY display_order').all() as Array<Record<string, unknown>>;
    return {
      settings: mapBusinessSettings(settingsRow),
      deliveryZones: zoneRows.map((z) => ({
        id: String(z.id),
        name_uz: String(z.name_uz),
        estimated_minutes: z.estimated_minutes !== null ? Number(z.estimated_minutes) : null,
        fee_uzs: z.fee_uzs !== null ? Number(z.fee_uzs) : null,
        fee_note_uz: String(z.fee_note_uz),
        is_active: Boolean(z.is_active),
        display_order: Number(z.display_order),
      })),
    };
  } catch (err) {
    console.error('getAdminSettingsData fallback:', err);
    return {
      settings: FALLBACK_PUBLIC_DATA.settings,
      deliveryZones: FALLBACK_PUBLIC_DATA.deliveryZones,
    };
  }
}

export interface PublicSiteData {
  settings: BusinessSettings;
  hours: BusinessHours[];
  exceptions: BusinessException[];
  categories: Category[];
  products: Product[];
  gallery: GalleryAsset[];
  testimonials: Testimonial[];
  faq: FaqItem[];
  deliveryZones: DeliveryZone[];
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  try {
    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdminClient();
      const [
        { data: settingsRow },
        { data: hoursRows },
        { data: exceptionRows },
        { data: categoryRows },
        { data: productRows },
        { data: variantRows },
        { data: galleryRows },
        { data: testimonialRows },
        { data: faqRows },
        { data: zoneRows },
      ] = await Promise.all([
        sb.from('business_settings').select('*').eq('id', 1).single(),
        sb.from('business_hours').select('*').order('day_of_week'),
        sb.from('business_exceptions').select('*').order('exception_date'),
        sb.from('categories').select('*').eq('is_active', true).order('display_order'),
        sb.from('products').select('*').eq('is_published', true).eq('is_draft', false).order('display_order'),
        sb.from('product_variants').select('*').order('display_order'),
        sb.from('gallery_assets').select('*').eq('is_published', true).order('display_order'),
        sb.from('testimonials').select('*').eq('is_approved', true).order('display_order'),
        sb.from('faq_items').select('*').eq('is_published', true).order('display_order'),
        sb.from('delivery_zones').select('*').eq('is_active', true).order('display_order'),
      ]);

      const catMap = new Map<string, Category>();
      (categoryRows || []).forEach((c: Record<string, unknown>) => {
        catMap.set(String(c.id), c as unknown as Category);
      });

      const variantsByProduct = new Map<string, ProductVariant[]>();
      (variantRows || []).forEach((v: Record<string, unknown>) => {
        const mapped = mapVariantRow(v);
        const list = variantsByProduct.get(mapped.product_id) || [];
        list.push(mapped);
        variantsByProduct.set(mapped.product_id, list);
      });

      const now = Date.now();
      const products = (productRows || []).map((p: Record<string, unknown>) => {
        const prod = mapProductRow(
          p,
          variantsByProduct.get(String(p.id)) || [],
          catMap.get(String(p.category_id))?.name_uz
        );
        if (prod.promo_badge_expires_at && new Date(prod.promo_badge_expires_at).getTime() < now) {
          prod.promo_badge_uz = null;
        }
        return prod;
      });

      const nonEmptyCategoryIds = new Set(products.map((p) => p.category_id));
      const categories = (categoryRows || [])
        .map((c: Record<string, unknown>) => c as unknown as Category)
        .filter((c) => nonEmptyCategoryIds.has(c.id));

      const settings = mapBusinessSettings(settingsRow as Record<string, unknown>);
      const faq = syncFaqWithProducts(faqRows as FaqItem[], products, settings);

      return {
        settings,
        hours: (hoursRows || []) as BusinessHours[],
        exceptions: (exceptionRows || []) as BusinessException[],
        categories,
        products,
        gallery: (galleryRows || []) as GalleryAsset[],
        testimonials: (testimonialRows || []) as Testimonial[],
        faq,
        deliveryZones: (zoneRows || []) as DeliveryZone[],
      };
    }

    // SQLite Local / Serverless /tmp Mode
    const db = tryGetSqliteDb();
    if (!db) {
      return FALLBACK_PUBLIC_DATA;
    }
  const settingsRow = db.prepare('SELECT * FROM business_settings WHERE id = 1').get() as Record<string, unknown>;
  const hoursRows = db.prepare('SELECT * FROM business_hours ORDER BY day_of_week').all() as Array<Record<string, unknown>>;
  const exceptionRows = db.prepare('SELECT * FROM business_exceptions ORDER BY exception_date').all() as Array<Record<string, unknown>>;
  const categoryRows = db.prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const productRows = db.prepare('SELECT * FROM products WHERE is_published = 1 AND is_draft = 0 ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const variantRows = db.prepare('SELECT * FROM product_variants ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const galleryRows = db.prepare('SELECT * FROM gallery_assets WHERE is_published = 1 ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const testimonialRows = db.prepare('SELECT * FROM testimonials WHERE is_approved = 1 ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const faqRows = db.prepare('SELECT * FROM faq_items WHERE is_published = 1 ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const zoneRows = db.prepare('SELECT * FROM delivery_zones WHERE is_active = 1 ORDER BY display_order').all() as Array<Record<string, unknown>>;

  const catMap = new Map<string, Category>();
  categoryRows.forEach((c) => {
    catMap.set(String(c.id), {
      id: String(c.id),
      slug: String(c.slug),
      name_uz: String(c.name_uz),
      description_uz: c.description_uz ? String(c.description_uz) : null,
      category_note_uz: c.category_note_uz ? String(c.category_note_uz) : null,
      display_order: Number(c.display_order),
      is_active: Boolean(c.is_active),
    });
  });

  const variantsByProduct = new Map<string, ProductVariant[]>();
  variantRows.forEach((v) => {
    const mapped = mapVariantRow(v);
    const list = variantsByProduct.get(mapped.product_id) || [];
    list.push(mapped);
    variantsByProduct.set(mapped.product_id, list);
  });

  const now = Date.now();
  const products = productRows.map((p) => {
    const prod = mapProductRow(p, variantsByProduct.get(String(p.id)) || [], catMap.get(String(p.category_id))?.name_uz);
    if (prod.promo_badge_expires_at && new Date(prod.promo_badge_expires_at).getTime() < now) {
      prod.promo_badge_uz = null;
    }
    return prod;
  });

  const nonEmptyCategoryIds = new Set(products.map((p) => p.category_id));
  const categories = Array.from(catMap.values()).filter((c) => nonEmptyCategoryIds.has(c.id));

  const settings = mapBusinessSettings(settingsRow);
  const faq = syncFaqWithProducts(
    faqRows.map((f) => ({
      id: String(f.id),
      question_uz: String(f.question_uz),
      answer_uz: String(f.answer_uz),
      is_published: Boolean(f.is_published),
      display_order: Number(f.display_order),
    })),
    products,
    settings
  );

  return {
    settings,
    hours: hoursRows.map((h) => ({
      id: Number(h.id),
      day_of_week: Number(h.day_of_week),
      day_name_uz: String(h.day_name_uz),
      open_time: String(h.open_time),
      close_time: String(h.close_time),
      lunch_break_start: h.lunch_break_start ? String(h.lunch_break_start) : null,
      lunch_break_end: h.lunch_break_end ? String(h.lunch_break_end) : null,
      is_closed: Boolean(h.is_closed),
    })),
    exceptions: exceptionRows.map((e) => ({
      id: String(e.id),
      exception_date: String(e.exception_date),
      title_uz: String(e.title_uz),
      is_closed: Boolean(e.is_closed),
      open_time: e.open_time ? String(e.open_time) : null,
      close_time: e.close_time ? String(e.close_time) : null,
      note_uz: e.note_uz ? String(e.note_uz) : null,
    })),
    categories,
    products,
    gallery: galleryRows.map((g) => ({
      id: String(g.id),
      title_uz: String(g.title_uz),
      caption_uz: g.caption_uz ? String(g.caption_uz) : null,
      media_type: String(g.media_type) as 'image' | 'video',
      media_url: String(g.media_url),
      poster_url: g.poster_url ? String(g.poster_url) : null,
      source_type: String(g.source_type) as GalleryAsset['source_type'],
      aspect_ratio: String(g.aspect_ratio),
      is_published: Boolean(g.is_published),
      display_order: Number(g.display_order),
    })),
    testimonials: testimonialRows.map((t) => ({
      id: String(t.id),
      author_label_uz: String(t.author_label_uz),
      quote_uz: String(t.quote_uz),
      source_label_uz: String(t.source_label_uz),
      is_approved: Boolean(t.is_approved),
      display_order: Number(t.display_order),
    })),
    faq,
    deliveryZones: zoneRows.map((z) => ({
      id: String(z.id),
      name_uz: String(z.name_uz),
      estimated_minutes: z.estimated_minutes !== null ? Number(z.estimated_minutes) : null,
      fee_uzs: z.fee_uzs !== null ? Number(z.fee_uzs) : null,
      fee_note_uz: String(z.fee_note_uz),
      is_active: Boolean(z.is_active),
      display_order: Number(z.display_order),
    })),
  };
  } catch (err) {
    console.error('getPublicSiteData fallback:', err);
    return FALLBACK_PUBLIC_DATA;
  }
}

function syncFaqWithProducts(faqs: FaqItem[], products: Product[], settings: BusinessSettings): FaqItem[] {
  const zigir = products.find((p) => p.slug === 'zigir-osh');
  return faqs.map((item) => {
    if (item.id === '77777777-7777-4777-8777-777777777702' && zigir?.price_uzs) {
      return {
        ...item,
        answer_uz: `Ziğir oşning bir porsiyasi ${formatUzs(zigir.price_uzs)}.`,
      };
    }
    if (item.id === '77777777-7777-4777-8777-777777777701') {
      return {
        ...item,
        answer_uz: `Buyurtma asosidagi oşlarimiz ${settings.standard_prep_minutes} daqiqada tayyorlanadi. Katta marosimlar va maxsus taomlar uçun tayyorlaniş vaqtini oldindan kelişib olamiz.`,
      };
    }
    return item;
  });
}

// ============================================================================
// ORDER CREATION (ATOMIC, SERVER-PRICED, IDEMPOTENT)
// ============================================================================

export interface CreateOrderInput {
  idempotencyKey?: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string | null;
  landmark?: string | null;
  requestedTimeType: 'asap' | 'scheduled';
  requestedTimeValue?: string | null;
  customerNote?: string | null;
  items: Array<{
    productId: string;
    variantId?: string | null;
    quantity: number;
  }>;
}

async function getProductsForOrderValidation(
  productIds: string[],
  variantIds: string[]
): Promise<Map<string, Product>> {
  const uniqueProdIds = Array.from(new Set(productIds.filter(Boolean)));
  const uniqueVarIds = Array.from(new Set(variantIds.filter(Boolean)));

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const [{ data: prodRows, error: prodErr }, varRes] = await Promise.all([
      sb.from('products').select('*').in('id', uniqueProdIds),
      uniqueVarIds.length > 0
        ? sb.from('product_variants').select('*').in('id', uniqueVarIds)
        : Promise.resolve({ data: [] as Record<string, unknown>[], error: null }),
    ]);

    if (prodErr) {
      throw new Error(`Taomlarni tekşirişda xatolik: ${prodErr.message}`);
    }

    const variantsByProduct = new Map<string, ProductVariant[]>();
    ((varRes.data || []) as Record<string, unknown>[]).forEach((v) => {
      const mv = mapVariantRow(v);
      const list = variantsByProduct.get(mv.product_id) || [];
      list.push(mv);
      variantsByProduct.set(mv.product_id, list);
    });

    const map = new Map<string, Product>();
    ((prodRows || []) as Record<string, unknown>[]).forEach((row) => {
      const p = mapProductRow(row, variantsByProduct.get(String(row.id)) || []);
      map.set(p.id, p);
    });
    return map;
  }

  const db = tryGetSqliteDb();
  if (!db) {
    return new Map(FALLBACK_PUBLIC_DATA.products.map((p) => [p.id, p]));
  }
  const placeholders = uniqueProdIds.map(() => '?').join(',');
  const prodRows = uniqueProdIds.length
    ? (db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`).all(...uniqueProdIds) as Array<Record<string, unknown>>)
    : [];
  const varRows = uniqueVarIds.length
    ? (db
        .prepare(`SELECT * FROM product_variants WHERE id IN (${uniqueVarIds.map(() => '?').join(',')})`)
        .all(...uniqueVarIds) as Array<Record<string, unknown>>)
    : [];

  const variantsByProduct = new Map<string, ProductVariant[]>();
  varRows.forEach((v) => {
    const mv = mapVariantRow(v);
    const list = variantsByProduct.get(mv.product_id) || [];
    list.push(mv);
    variantsByProduct.set(mv.product_id, list);
  });

  const map = new Map<string, Product>();
  prodRows.forEach((row) => {
    const p = mapProductRow(row, variantsByProduct.get(String(row.id)) || []);
    map.set(p.id, p);
  });
  return map;
}

export async function createOrderAtomic(input: CreateOrderInput): Promise<{ order: Order; isDuplicate: boolean }> {
  if (!input.items || input.items.length === 0) {
    throw new Error('Savatingiz hozirça böş.');
  }

  const requestedProductIds = input.items.map((it) => it.productId);
  const requestedVariantIds = input.items
    .map((it) => it.variantId)
    .filter((v): v is string => Boolean(v));

  // Run idempotency check and lean catalog lookup in parallel (1 round-trip instead of 2)
  const [existing, productMap] = await Promise.all([
    input.idempotencyKey ? findOrderByIdempotencyKey(input.idempotencyKey) : Promise.resolve(null),
    getProductsForOrderValidation(requestedProductIds, requestedVariantIds),
  ]);

  if (existing) {
    return { order: existing, isDuplicate: true };
  }

  const resolvedItems: Array<{
    productId: string;
    variantId: string | null;
    productNameSnapshot: string;
    variantLabelSnapshot: string | null;
    unitSnapshot: string;
    unitPriceUzsSnapshot: number;
    quantity: number;
    lineTotalUzs: number;
  }> = [];

  let subtotalUzs = 0;

  for (const reqItem of input.items) {
    if (!Number.isFinite(reqItem.quantity) || reqItem.quantity <= 0 || reqItem.quantity > 100) {
      throw new Error('Taom miqdorini tekşiring.');
    }

    const product = productMap.get(reqItem.productId);
    if (!product || !product.is_available || !product.is_published || product.is_draft) {
      throw new Error('Tanlangan taom hozir mavjud emas.');
    }

    let unitPrice: number | null = null;
    let unitSnapshot = product.measurement_unit_uz;
    let variantLabel: string | null = null;
    let resolvedVariantId: string | null = null;

    if (reqItem.variantId) {
      const variant = product.variants?.find((v) => v.id === reqItem.variantId);
      if (!variant || !variant.is_available || !variant.online_order_enabled || !variant.price_uzs) {
        throw new Error(`"${product.name_uz}"ning tanlangan varianti hozir onlayn buyurtma uçun mavjud emas.`);
      }
      unitPrice = variant.price_uzs;
      unitSnapshot = variant.unit_uz;
      variantLabel = variant.label_uz;
      resolvedVariantId = variant.id;
    } else {
      if (!product.online_order_enabled || !product.price_uzs || product.price_uzs <= 0) {
        throw new Error(`"${product.name_uz}" uçun aniq onlayn narx belgilanmagan. Telefon orqali buyurtma bering.`);
      }
      unitPrice = product.price_uzs;
    }

    const lineTotal = Math.round(unitPrice * reqItem.quantity);
    if (lineTotal <= 0) {
      throw new Error('Taom narxini hisoblaşda xatolik yuz berdi.');
    }

    subtotalUzs += lineTotal;
    resolvedItems.push({
      productId: product.id,
      variantId: resolvedVariantId,
      productNameSnapshot: product.name_uz,
      variantLabelSnapshot: variantLabel,
      unitSnapshot,
      unitPriceUzsSnapshot: unitPrice,
      quantity: reqItem.quantity,
      lineTotalUzs: lineTotal,
    });
  }

  const orderId = crypto.randomUUID();
  const trackingToken = crypto.randomBytes(20).toString('hex');
  const orderRef = `ZGR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data: orderRow, error: orderErr } = await sb
      .from('orders')
      .insert({
        id: orderId,
        order_ref: orderRef,
        tracking_token: trackingToken,
        idempotency_key: input.idempotencyKey || null,
        customer_name: input.customerName.trim(),
        customer_phone: input.customerPhone.trim(),
        delivery_method: input.deliveryMethod,
        delivery_address: input.deliveryMethod === 'delivery' ? (input.deliveryAddress?.trim() || null) : null,
        landmark: input.landmark?.trim() || null,
        requested_time_type: input.requestedTimeType,
        requested_time_value: input.requestedTimeValue?.trim() || null,
        customer_note: input.customerNote?.trim() || null,
        subtotal_uzs: subtotalUzs,
        delivery_fee_uzs: 0,
        collected_amount_uzs: 0,
        is_paid: false,
        payment_method: 'operator_confirmation',
        status: 'new',
      })
      .select('*')
      .single();

    if (orderErr || !orderRow) {
      console.error('[createOrderAtomic] Supabase orders insert failed:', orderErr);
      const errDetail = orderErr
        ? [orderErr.message, orderErr.code ? `[${orderErr.code}]` : '', orderErr.details || '']
            .filter(Boolean)
            .join(' ')
        : 'Nomaʼlum baza xatoligi';
      throw new Error(`Buyurtmani saqlaşda xatolik yuz berdi: ${errDetail}`);
    }

    const itemsPayload = resolvedItems.map((it) => ({
      id: crypto.randomUUID(),
      order_id: orderId,
      product_id: it.productId,
      variant_id: it.variantId,
      product_name_snapshot: it.productNameSnapshot,
      variant_label_snapshot: it.variantLabelSnapshot,
      unit_snapshot: it.unitSnapshot,
      unit_price_uzs_snapshot: it.unitPriceUzsSnapshot,
      quantity: it.quantity,
      line_total_uzs: it.lineTotalUzs,
    }));

    const [{ error: itemsErr }, { error: histErr }, { error: notifErr }] = await Promise.all([
      sb.from('order_items').insert(itemsPayload),
      sb.from('order_status_history').insert({
        id: crypto.randomUUID(),
        order_id: orderId,
        status: 'new',
        note_uz: 'Buyurtma mijoz tomonidan yuborildi',
        changed_by: 'customer',
      }),
      sb.from('notification_jobs').insert({
        id: crypto.randomUUID(),
        channel: 'telegram',
        event_type: 'new_order',
        reference_id: orderId,
        payload: { orderRef, subtotalUzs },
        status: 'pending',
      }),
    ]);

    if (itemsErr) {
      console.error('[createOrderAtomic] Supabase order_items insert failed:', itemsErr);
      await sb.from('orders').delete().eq('id', orderId);
      const itemDetail = [itemsErr.message, itemsErr.code ? `[${itemsErr.code}]` : '', itemsErr.details || '']
        .filter(Boolean)
        .join(' ');
      throw new Error(`Buyurtma tarkibini saqlaşda xatolik yuz berdi: ${itemDetail}`);
    }
    if (histErr) {
      console.error('[createOrderAtomic] order_status_history insert warning:', histErr);
    }
    if (notifErr) {
      console.error('[createOrderAtomic] notification_jobs insert warning:', notifErr);
    }

    return {
      order: {
        ...(orderRow as Order),
        items: itemsPayload as OrderItem[],
      },
      isDuplicate: false,
    };
  }

  // SQLite atomic transaction (with in-memory serverless fallback if SQLite unavailable)
  const db = tryGetSqliteDb();
  if (!db) {
    const fallbackOrder: Order = {
      id: orderId,
      order_ref: orderRef,
      tracking_token: trackingToken,
      idempotency_key: input.idempotencyKey || null,
      customer_name: input.customerName.trim(),
      customer_phone: input.customerPhone.trim(),
      delivery_method: input.deliveryMethod,
      delivery_address: input.deliveryMethod === 'delivery' ? (input.deliveryAddress?.trim() || null) : null,
      landmark: input.landmark?.trim() || null,
      requested_time_type: input.requestedTimeType,
      requested_time_value: input.requestedTimeValue?.trim() || null,
      customer_note: input.customerNote?.trim() || null,
      admin_note: null,
      subtotal_uzs: subtotalUzs,
      delivery_fee_uzs: 0,
      collected_amount_uzs: 0,
      is_paid: false,
      payment_method: 'operator_confirmation',
      status: 'new',
      created_at: nowIso,
      updated_at: nowIso,
      items: resolvedItems.map((it) => ({
        id: crypto.randomUUID(),
        order_id: orderId,
        product_id: it.productId,
        variant_id: it.variantId,
        product_name_snapshot: it.productNameSnapshot,
        variant_label_snapshot: it.variantLabelSnapshot,
        unit_snapshot: it.unitSnapshot,
        unit_price_uzs_snapshot: it.unitPriceUzsSnapshot,
        quantity: it.quantity,
        line_total_uzs: it.lineTotalUzs,
      })),
    };
    memoryOrdersStore.unshift(fallbackOrder);
    return { order: fallbackOrder, isDuplicate: false };
  }
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO orders (id, order_ref, tracking_token, idempotency_key,
        customer_name, customer_phone, delivery_method, delivery_address, landmark,
        requested_time_type, requested_time_value, customer_note,
        subtotal_uzs, delivery_fee_uzs, collected_amount_uzs, is_paid, payment_method, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 'operator_confirmation', 'new', ?, ?)
    `).run(
      orderId,
      orderRef,
      trackingToken,
      input.idempotencyKey || null,
      input.customerName.trim(),
      input.customerPhone.trim(),
      input.deliveryMethod,
      input.deliveryMethod === 'delivery' ? (input.deliveryAddress?.trim() || null) : null,
      input.landmark?.trim() || null,
      input.requestedTimeType,
      input.requestedTimeValue?.trim() || null,
      input.customerNote?.trim() || null,
      subtotalUzs,
      nowIso,
      nowIso
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (id, order_id, product_id, variant_id,
        product_name_snapshot, variant_label_snapshot, unit_snapshot,
        unit_price_uzs_snapshot, quantity, line_total_uzs) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const savedItems: OrderItem[] = [];
    for (const it of resolvedItems) {
      const itemId = crypto.randomUUID();
      insertItem.run(
        itemId,
        orderId,
        it.productId,
        it.variantId,
        it.productNameSnapshot,
        it.variantLabelSnapshot,
        it.unitSnapshot,
        it.unitPriceUzsSnapshot,
        it.quantity,
        it.lineTotalUzs
      );
      savedItems.push({
        id: itemId,
        order_id: orderId,
        product_id: it.productId,
        variant_id: it.variantId,
        product_name_snapshot: it.productNameSnapshot,
        variant_label_snapshot: it.variantLabelSnapshot,
        unit_snapshot: it.unitSnapshot,
        unit_price_uzs_snapshot: it.unitPriceUzsSnapshot,
        quantity: it.quantity,
        line_total_uzs: it.lineTotalUzs,
      });
    }

    db.prepare(
      'INSERT INTO order_status_history (id, order_id, status, note_uz, changed_by, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), orderId, 'new', 'Buyurtma mijoz tomonidan yuborildi', 'customer', nowIso);

    db.prepare(
      'INSERT INTO notification_jobs (id, channel, event_type, reference_id, payload, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), 'telegram', 'new_order', orderId, JSON.stringify({ orderRef, subtotalUzs }), 'pending', nowIso, nowIso);

    db.exec('COMMIT');

    const order: Order = {
      id: orderId,
      order_ref: orderRef,
      tracking_token: trackingToken,
      idempotency_key: input.idempotencyKey || null,
      customer_name: input.customerName.trim(),
      customer_phone: input.customerPhone.trim(),
      delivery_method: input.deliveryMethod,
      delivery_address: input.deliveryMethod === 'delivery' ? (input.deliveryAddress?.trim() || null) : null,
      landmark: input.landmark?.trim() || null,
      requested_time_type: input.requestedTimeType,
      requested_time_value: input.requestedTimeValue?.trim() || null,
      customer_note: input.customerNote?.trim() || null,
      admin_note: null,
      subtotal_uzs: subtotalUzs,
      delivery_fee_uzs: 0,
      collected_amount_uzs: 0,
      is_paid: false,
      payment_method: 'operator_confirmation',
      status: 'new',
      created_at: nowIso,
      updated_at: nowIso,
      items: savedItems,
    };

    return { order, isDuplicate: false };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

async function findOrderByIdempotencyKey(key: string): Promise<Order | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('orders').select('*').eq('idempotency_key', key).maybeSingle();
    if (!data) return null;
    const { data: items } = await sb.from('order_items').select('*').eq('order_id', data.id);
    return { ...(data as Order), items: (items || []) as OrderItem[] };
  }
  const db = tryGetSqliteDb();
  if (!db) {
    return memoryOrdersStore.find((o) => o.idempotency_key === key) || null;
  }
  const row = db.prepare('SELECT * FROM orders WHERE idempotency_key = ?').get(key) as Record<string, unknown> | undefined;
  if (!row) return null;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(String(row.id)) as unknown as OrderItem[];
  return mapOrderRow(row, items);
}

function mapOrderRow(row: Record<string, unknown>, items: OrderItem[] = [], history: OrderStatusHistoryItem[] = []): Order {
  return {
    id: String(row.id),
    order_ref: String(row.order_ref),
    tracking_token: String(row.tracking_token),
    idempotency_key: row.idempotency_key ? String(row.idempotency_key) : null,
    customer_name: String(row.customer_name),
    customer_phone: String(row.customer_phone),
    delivery_method: String(row.delivery_method) as DeliveryMethod,
    delivery_address: row.delivery_address ? String(row.delivery_address) : null,
    landmark: row.landmark ? String(row.landmark) : null,
    requested_time_type: String(row.requested_time_type) as 'asap' | 'scheduled',
    requested_time_value: row.requested_time_value ? String(row.requested_time_value) : null,
    customer_note: row.customer_note ? String(row.customer_note) : null,
    admin_note: row.admin_note ? String(row.admin_note) : null,
    subtotal_uzs: Number(row.subtotal_uzs),
    delivery_fee_uzs: Number(row.delivery_fee_uzs ?? 0),
    collected_amount_uzs: Number(row.collected_amount_uzs ?? 0),
    is_paid: Boolean(row.is_paid),
    payment_method: String(row.payment_method ?? 'operator_confirmation'),
    status: String(row.status) as OrderStatus,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    items,
    history,
  };
}

export interface SanitizedOrderTracking {
  order_ref: string;
  status: OrderStatus;
  delivery_method: DeliveryMethod;
  requested_time_type: 'asap' | 'scheduled';
  requested_time_value: string | null;
  subtotal_uzs: number;
  delivery_fee_uzs: number;
  created_at: string;
  updated_at: string;
  items: Array<{
    product_name_snapshot: string;
    variant_label_snapshot: string | null;
    unit_snapshot: string;
    unit_price_uzs_snapshot: number;
    quantity: number;
    line_total_uzs: number;
  }>;
  history: Array<{
    status: OrderStatus;
    note_uz: string | null;
    created_at: string;
  }>;
}

export async function getOrderTrackingByToken(token: string): Promise<SanitizedOrderTracking | null> {
  if (!token || token.length < 16) return null;

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data: order } = await sb.from('orders').select('*').eq('tracking_token', token).maybeSingle();
    if (!order) return null;
    const [{ data: items }, { data: history }] = await Promise.all([
      sb.from('order_items').select('*').eq('order_id', order.id),
      sb.from('order_status_history').select('*').eq('order_id', order.id).order('created_at', { ascending: true }),
    ]);
    return sanitizeTracking(order as Order, (items || []) as OrderItem[], (history || []) as OrderStatusHistoryItem[]);
  }

  const db = tryGetSqliteDb();
  if (!db) {
    const memOrder = memoryOrdersStore.find((o) => o.tracking_token === token);
    return memOrder ? sanitizeTracking(memOrder, memOrder.items || [], memOrder.history || []) : null;
  }
  const row = db.prepare('SELECT * FROM orders WHERE tracking_token = ?').get(token) as Record<string, unknown> | undefined;
  if (!row) return null;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(String(row.id)) as unknown as OrderItem[];
  const history = db
    .prepare('SELECT * FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC')
    .all(String(row.id)) as unknown as OrderStatusHistoryItem[];
  return sanitizeTracking(mapOrderRow(row), items, history);
}

function sanitizeTracking(order: Order, items: OrderItem[], history: OrderStatusHistoryItem[]): SanitizedOrderTracking {
  // Never expose full customer phone, name, or address on public tracking URLs
  return {
    order_ref: order.order_ref,
    status: order.status,
    delivery_method: order.delivery_method,
    requested_time_type: order.requested_time_type,
    requested_time_value: order.requested_time_value,
    subtotal_uzs: order.subtotal_uzs,
    delivery_fee_uzs: order.delivery_fee_uzs,
    created_at: order.created_at,
    updated_at: order.updated_at,
    items: items.map((it) => ({
      product_name_snapshot: it.product_name_snapshot,
      variant_label_snapshot: it.variant_label_snapshot,
      unit_snapshot: it.unit_snapshot,
      unit_price_uzs_snapshot: it.unit_price_uzs_snapshot,
      quantity: it.quantity,
      line_total_uzs: it.line_total_uzs,
    })),
    history: history.map((h) => ({
      status: h.status,
      note_uz: h.note_uz,
      created_at: h.created_at,
    })),
  };
}

// ============================================================================
// CEREMONY INQUIRIES
// ============================================================================

export async function createCeremonyInquiry(input: {
  customerName: string;
  customerPhone: string;
  eventDate: string;
  guestCount: number;
  note?: string | null;
}): Promise<CeremonyInquiry> {
  const id = crypto.randomUUID();
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data, error } = await sb
      .from('ceremony_inquiries')
      .insert({
        id,
        customer_name: input.customerName.trim(),
        customer_phone: input.customerPhone.trim(),
        event_date: input.eventDate.trim(),
        guest_count: input.guestCount,
        note: input.note?.trim() || null,
        status: 'new',
      })
      .select('*')
      .single();
    if (error || !data) {
      console.error('[createCeremonyInquiry] Supabase insert failed:', error);
      throw new Error(
        error ? `Sörovni saqlaşda xatolik yuz berdi: ${error.message}` : 'Sörovni saqlaşda xatolik yuz berdi.'
      );
    }
    return data as CeremonyInquiry;
  }

  const db = tryGetSqliteDb();
  const inquiry: CeremonyInquiry = {
    id,
    customer_name: input.customerName.trim(),
    customer_phone: input.customerPhone.trim(),
    event_date: input.eventDate.trim(),
    guest_count: input.guestCount,
    note: input.note?.trim() || null,
    status: 'new',
    admin_note: null,
    created_at: nowIso,
    updated_at: nowIso,
  };
  if (!db) {
    memoryCeremoniesStore.unshift(inquiry);
    return inquiry;
  }
  db.prepare(`
    INSERT INTO ceremony_inquiries (id, customer_name, customer_phone, event_date, guest_count, note, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'new', ?, ?)
  `).run(id, inquiry.customer_name, inquiry.customer_phone, inquiry.event_date, inquiry.guest_count, inquiry.note, nowIso, nowIso);

  return inquiry;
}

// ============================================================================
// ADMIN DATA ACCESS & MUTATIONS
// ============================================================================

export async function getAdminProfileByEmail(email: string): Promise<(AdminProfile & { password_hash?: string | null }) | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('admin_profiles').select('*').eq('email', email.toLowerCase()).maybeSingle();
    return (data as AdminProfile) || null;
  }
  const db = tryGetSqliteDb();
  if (!db) return null;
  const row = db.prepare('SELECT * FROM admin_profiles WHERE lower(email) = lower(?)').get(email) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    email: String(row.email),
    full_name: String(row.full_name),
    role_id: String(row.role_id) as AdminProfile['role_id'],
    password_hash: row.password_hash ? String(row.password_hash) : null,
    is_active: Boolean(row.is_active),
    last_login_at: row.last_login_at ? String(row.last_login_at) : null,
    created_at: String(row.created_at),
  };
}

export async function upsertAdminProfileLocal(email: string, fullName: string, roleId: AdminProfile['role_id'], passwordHash: string) {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('admin_profiles').upsert(
      {
        email: email.toLowerCase(),
        full_name: fullName,
        role_id: roleId,
        is_active: true,
      },
      { onConflict: 'email' }
    );
    return;
  }
  const db = tryGetSqliteDb();
  if (!db) return;
  const existing = db.prepare('SELECT id FROM admin_profiles WHERE lower(email) = lower(?)').get(email) as { id: string } | undefined;
  if (existing) {
    db.prepare('UPDATE admin_profiles SET full_name = ?, role_id = ?, password_hash = ?, is_active = 1, updated_at = datetime("now") WHERE id = ?')
      .run(fullName, roleId, passwordHash, existing.id);
  } else {
    db.prepare('INSERT INTO admin_profiles (id, email, full_name, role_id, password_hash, is_active) VALUES (?, ?, ?, ?, ?, 1)')
      .run(crypto.randomUUID(), email.toLowerCase(), fullName, roleId, passwordHash);
  }
}

export async function listOrdersAdmin(): Promise<Order[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const [{ data: orders }, { data: items }] = await Promise.all([
      sb.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
      sb.from('order_items').select('*'),
    ]);
    const itemMap = new Map<string, OrderItem[]>();
    (items || []).forEach((it: OrderItem) => {
      const list = itemMap.get(it.order_id) || [];
      list.push(it);
      itemMap.set(it.order_id, list);
    });
    return (orders || []).map((o: Order) => ({ ...o, items: itemMap.get(o.id) || [] }));
  }

  const db = tryGetSqliteDb();
  if (!db) return memoryOrdersStore;
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200').all() as Array<Record<string, unknown>>;
  const itemRows = db.prepare('SELECT * FROM order_items').all() as unknown as OrderItem[];
  const itemMap = new Map<string, OrderItem[]>();
  itemRows.forEach((it) => {
    const list = itemMap.get(it.order_id) || [];
    list.push(it);
    itemMap.set(it.order_id, list);
  });
  return rows.map((r) => mapOrderRow(r, itemMap.get(String(r.id)) || []));
}

export async function updateOrderStatusAdmin(params: {
  orderId: string;
  status: OrderStatus;
  adminNote?: string | null;
  isPaid?: boolean;
  collectedAmountUzs?: number;
  changedBy: string;
}): Promise<Order | null> {
  const nowIso = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const updateData: Record<string, unknown> = {
      status: params.status,
      updated_at: nowIso,
    };
    if (params.adminNote !== undefined) updateData.admin_note = params.adminNote;
    if (params.isPaid !== undefined) updateData.is_paid = params.isPaid;
    if (params.collectedAmountUzs !== undefined) updateData.collected_amount_uzs = params.collectedAmountUzs;

    const { data, error } = await sb.from('orders').update(updateData).eq('id', params.orderId).select('*').single();
    if (error || !data) return null;

    await sb.from('order_status_history').insert({
      id: crypto.randomUUID(),
      order_id: params.orderId,
      status: params.status,
      note_uz: params.adminNote || null,
      changed_by: params.changedBy,
    });
    return data as Order;
  }

  const db = getSqliteDb();
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.orderId) as Record<string, unknown> | undefined;
  if (!existing) return null;

  db.prepare(`
    UPDATE orders
    SET status = ?,
        admin_note = COALESCE(?, admin_note),
        is_paid = COALESCE(?, is_paid),
        collected_amount_uzs = COALESCE(?, collected_amount_uzs),
        updated_at = ?
    WHERE id = ?
  `).run(
    params.status,
    params.adminNote !== undefined ? params.adminNote : null,
    params.isPaid !== undefined ? (params.isPaid ? 1 : 0) : null,
    params.collectedAmountUzs !== undefined ? params.collectedAmountUzs : null,
    nowIso,
    params.orderId
  );

  db.prepare('INSERT INTO order_status_history (id, order_id, status, note_uz, changed_by, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(crypto.randomUUID(), params.orderId, params.status, params.adminNote || null, params.changedBy, nowIso);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.orderId) as Record<string, unknown>;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(params.orderId) as unknown as OrderItem[];
  return mapOrderRow(updated, items);
}

export function computeDashboardStatsFromOrders(orders: Order[]) {
  const now = new Date();
  const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(now);
  const weekAgo = new Date(now.getTime() - 7 * 86400000);
  const monthAgo = new Date(now.getTime() - 30 * 86400000);

  let todayOrders = 0;
  let newOrders = 0;
  let confirmedOrders = 0;
  let preparingOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;

  let todayCollectedRevenue = 0;
  let weeklyCollectedRevenue = 0;
  let monthlyCollectedRevenue = 0;
  let completedOrderValueSum = 0;
  let activeOrderValueSum = 0;

  const productCountMap = new Map<string, { name: string; qty: number }>();

  for (const o of orders) {
    const orderDate = new Date(o.created_at);
    const orderDayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(orderDate);

    if (orderDayStr === todayStr) todayOrders += 1;
    if (o.status === 'new') newOrders += 1;
    if (o.status === 'confirmed') confirmedOrders += 1;
    if (o.status === 'preparing') preparingOrders += 1;
    if (o.status === 'completed') {
      completedOrders += 1;
      completedOrderValueSum += o.subtotal_uzs;
    }
    if (o.status === 'cancelled') cancelledOrders += 1;
    if (o.status !== 'cancelled') activeOrderValueSum += o.subtotal_uzs;

    // Collected revenue strictly counts completed & payment-recorded orders
    if (o.status === 'completed' && o.is_paid && o.collected_amount_uzs > 0) {
      if (orderDayStr === todayStr) todayCollectedRevenue += o.collected_amount_uzs;
      if (orderDate >= weekAgo) weeklyCollectedRevenue += o.collected_amount_uzs;
      if (orderDate >= monthAgo) monthlyCollectedRevenue += o.collected_amount_uzs;
    }

    if (o.status !== 'cancelled' && o.items) {
      for (const it of o.items) {
        const cur = productCountMap.get(it.product_name_snapshot) || { name: it.product_name_snapshot, qty: 0 };
        cur.qty += it.quantity;
        productCountMap.set(it.product_name_snapshot, cur);
      }
    }
  }

  const topProducts = Array.from(productCountMap.values())
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const nonCancelledCount = orders.filter((o) => o.status !== 'cancelled').length;
  const averageOrderValue = nonCancelledCount > 0 ? Math.round(activeOrderValueSum / nonCancelledCount) : 0;

  return {
    todayOrders,
    newOrders,
    confirmedOrders,
    preparingOrders,
    completedOrders,
    cancelledOrders,
    todayCollectedRevenue,
    weeklyCollectedRevenue,
    monthlyCollectedRevenue,
    completedOrderValueSum,
    averageOrderValue,
    topProducts,
    totalOrdersCount: orders.length,
  };
}

export async function getAdminDashboardStats() {
  const orders = await listOrdersAdmin();
  return computeDashboardStatsFromOrders(orders);
}

export async function listAllProductsAdmin(): Promise<Product[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const [{ data: prods }, { data: vars }, { data: cats }] = await Promise.all([
      sb.from('products').select('*').order('display_order'),
      sb.from('product_variants').select('*').order('display_order'),
      sb.from('categories').select('*'),
    ]);
    const catMap = new Map<string, string>();
    (cats || []).forEach((c: Record<string, unknown>) => catMap.set(String(c.id), String(c.name_uz)));
    const varMap = new Map<string, ProductVariant[]>();
    (vars || []).forEach((v: Record<string, unknown>) => {
      const mv = mapVariantRow(v);
      const list = varMap.get(mv.product_id) || [];
      list.push(mv);
      varMap.set(mv.product_id, list);
    });
    return (prods || []).map((p: Record<string, unknown>) =>
      mapProductRow(p, varMap.get(String(p.id)) || [], catMap.get(String(p.category_id)))
    );
  }

  const db = tryGetSqliteDb();
  if (!db) return FALLBACK_PUBLIC_DATA.products;
  const prods = db.prepare('SELECT * FROM products ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const vars = db.prepare('SELECT * FROM product_variants ORDER BY display_order').all() as Array<Record<string, unknown>>;
  const cats = db.prepare('SELECT * FROM categories').all() as Array<Record<string, unknown>>;
  const catMap = new Map<string, string>();
  cats.forEach((c) => catMap.set(String(c.id), String(c.name_uz)));
  const varMap = new Map<string, ProductVariant[]>();
  vars.forEach((v) => {
    const mv = mapVariantRow(v);
    const list = varMap.get(mv.product_id) || [];
    list.push(mv);
    varMap.set(mv.product_id, list);
  });
  return prods.map((p) => mapProductRow(p, varMap.get(String(p.id)) || [], catMap.get(String(p.category_id))));
}

export async function updateProductAdmin(id: string, patch: Partial<Product>) {
  const nowIso = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data, error } = await sb
      .from('products')
      .update({ ...patch, updated_at: nowIso })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  const db = getSqliteDb();
  const allowed: Array<keyof Product> = [
    'name_uz',
    'category_id',
    'short_description_uz',
    'full_description_uz',
    'image_url',
    'image_source_type',
    'price_uzs',
    'price_type',
    'price_display_uz',
    'measurement_unit_uz',
    'servings_count',
    'prep_time_minutes',
    'is_available',
    'is_featured',
    'promo_badge_uz',
    'online_order_enabled',
    'phone_order_enabled',
    'is_published',
    'is_draft',
    'is_candidate',
    'display_order',
  ];

  const sets: string[] = [];
  const vals: Array<string | number | null> = [];
  for (const k of allowed) {
    if (k in patch) {
      const v = patch[k];
      sets.push(`${k} = ?`);
      if (typeof v === 'boolean') vals.push(v ? 1 : 0);
      else if (v === undefined) vals.push(null);
      else vals.push(v as string | number | null);
    }
  }
  if (sets.length === 0) return null;
  sets.push('updated_at = ?');
  vals.push(nowIso, id);

  db.prepare(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`).run(...vals);
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}

export async function createProductAdmin(input: {
  category_id: string;
  name_uz: string;
  short_description_uz: string;
  image_url: string;
  price_uzs: number | null;
  price_type: Product['price_type'];
  price_display_uz: string | null;
  measurement_unit_uz: string;
  servings_count: number | null;
  online_order_enabled: boolean;
  is_published: boolean;
  is_draft: boolean;
}) {
  const id = crypto.randomUUID();
  const slug =
    input.name_uz
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    crypto.randomBytes(2).toString('hex');

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data, error } = await sb
      .from('products')
      .insert({ id, slug, ...input, phone_order_enabled: true })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  const db = getSqliteDb();
  db.prepare(`
    INSERT INTO products (
      id, category_id, slug, name_uz, short_description_uz, image_url,
      price_uzs, price_type, price_display_uz, measurement_unit_uz, servings_count,
      online_order_enabled, phone_order_enabled, is_published, is_draft, is_candidate, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0, 99)
  `).run(
    id,
    input.category_id,
    slug,
    input.name_uz,
    input.short_description_uz,
    input.image_url || '/images/zigir-osh.webp',
    input.price_uzs,
    input.price_type,
    input.price_display_uz,
    input.measurement_unit_uz,
    input.servings_count,
    input.online_order_enabled ? 1 : 0,
    input.is_published ? 1 : 0,
    input.is_draft ? 1 : 0
  );
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}

export async function listCeremoniesAdmin(): Promise<CeremonyInquiry[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('ceremony_inquiries').select('*').order('created_at', { ascending: false });
    return (data || []) as CeremonyInquiry[];
  }
  const db = tryGetSqliteDb();
  if (!db) return memoryCeremoniesStore;
  return db.prepare('SELECT * FROM ceremony_inquiries ORDER BY created_at DESC').all() as unknown as CeremonyInquiry[];
}

export async function updateCeremonyAdmin(id: string, status: CeremonyInquiry['status'], adminNote?: string | null) {
  const nowIso = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('ceremony_inquiries').update({ status, admin_note: adminNote ?? null, updated_at: nowIso }).eq('id', id);
    return;
  }
  const db = getSqliteDb();
  db.prepare('UPDATE ceremony_inquiries SET status = ?, admin_note = COALESCE(?, admin_note), updated_at = ? WHERE id = ?')
    .run(status, adminNote ?? null, nowIso, id);
}

export async function updateBusinessSettingsAdmin(patch: Partial<BusinessSettings>) {
  const nowIso = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('business_settings').update({ ...patch, updated_at: nowIso }).eq('id', 1);
    return;
  }
  const db = getSqliteDb();
  const allowed: Array<keyof BusinessSettings> = [
    'business_name',
    'founder_name',
    'founder_title',
    'founder_bio',
    'slogan',
    'description',
    'address_full',
    'landmark',
    'primary_phone',
    'delivery_phone',
    'additional_phone_1',
    'additional_phone_2',
    'reservation_phone',
    'instagram_main_url',
    'instagram_followers_display',
    'instagram_chef_url',
    'yandex_rating_display',
    'standard_prep_minutes',
    'delivery_rules_uz',
    'is_temporarily_closed',
    'temporary_closure_note_uz',
    'last_order_cutoff_minutes',
    'ga4_measurement_id',
    'meta_pixel_id',
    'analytics_enabled',
    'logo_url',
    'hero_image_url',
  ];
  const sets: string[] = [];
  const vals: Array<string | number | null> = [];
  for (const k of allowed) {
    if (k in patch) {
      const v = patch[k];
      sets.push(`${k} = ?`);
      if (typeof v === 'boolean') vals.push(v ? 1 : 0);
      else if (v === undefined) vals.push(null);
      else vals.push(v as string | number | null);
    }
  }
  if (sets.length === 0) return;
  sets.push('updated_at = ?');
  vals.push(nowIso);
  db.prepare(`UPDATE business_settings SET ${sets.join(', ')} WHERE id = 1`).run(...vals);
}

export async function listCategoriesAdmin(): Promise<Category[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('categories').select('*').order('display_order');
    return (data || []) as Category[];
  }
  const db = tryGetSqliteDb();
  if (!db) return FALLBACK_PUBLIC_DATA.categories;
  const rows = db.prepare('SELECT * FROM categories ORDER BY display_order').all() as Array<Record<string, unknown>>;
  return rows.map((c) => ({
    id: String(c.id),
    slug: String(c.slug),
    name_uz: String(c.name_uz),
    description_uz: c.description_uz ? String(c.description_uz) : null,
    category_note_uz: c.category_note_uz ? String(c.category_note_uz) : null,
    display_order: Number(c.display_order),
    is_active: Boolean(c.is_active),
  }));
}

export async function createCategoryAdmin(nameUz: string, descriptionUz?: string | null) {
  const id = crypto.randomUUID();
  const slug = nameUz.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + crypto.randomBytes(2).toString('hex');
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('categories').insert({ id, slug, name_uz: nameUz, description_uz: descriptionUz || null, display_order: 10, is_active: true });
    return;
  }
  const db = getSqliteDb();
  db.prepare('INSERT INTO categories (id, slug, name_uz, description_uz, display_order, is_active) VALUES (?, ?, ?, ?, 10, 1)')
    .run(id, slug, nameUz, descriptionUz || null);
}

export async function listTestimonialsAdmin(): Promise<Testimonial[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('testimonials').select('*').order('display_order');
    return (data || []) as Testimonial[];
  }
  const db = getSqliteDb();
  const rows = db.prepare('SELECT * FROM testimonials ORDER BY display_order').all() as Array<Record<string, unknown>>;
  return rows.map((t) => ({
    id: String(t.id),
    author_label_uz: String(t.author_label_uz),
    quote_uz: String(t.quote_uz),
    source_label_uz: String(t.source_label_uz),
    is_approved: Boolean(t.is_approved),
    display_order: Number(t.display_order),
  }));
}

export async function updateTestimonialAdmin(id: string, isApproved: boolean) {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('testimonials').update({ is_approved: isApproved }).eq('id', id);
    return;
  }
  const db = getSqliteDb();
  db.prepare('UPDATE testimonials SET is_approved = ? WHERE id = ?').run(isApproved ? 1 : 0, id);
}

export async function listGalleryAdmin(): Promise<GalleryAsset[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('gallery_assets').select('*').order('display_order');
    return (data || []) as GalleryAsset[];
  }
  const db = getSqliteDb();
  const rows = db.prepare('SELECT * FROM gallery_assets ORDER BY display_order').all() as Array<Record<string, unknown>>;
  return rows.map((g) => ({
    id: String(g.id),
    title_uz: String(g.title_uz),
    caption_uz: g.caption_uz ? String(g.caption_uz) : null,
    media_type: String(g.media_type) as 'image' | 'video',
    media_url: String(g.media_url),
    poster_url: g.poster_url ? String(g.poster_url) : null,
    source_type: String(g.source_type) as GalleryAsset['source_type'],
    aspect_ratio: String(g.aspect_ratio),
    is_published: Boolean(g.is_published),
    display_order: Number(g.display_order),
  }));
}

export async function createGalleryAdmin(input: {
  title_uz: string;
  caption_uz?: string | null;
  media_url: string;
  source_type: GalleryAsset['source_type'];
}) {
  const id = crypto.randomUUID();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('gallery_assets').insert({ id, ...input, media_type: 'image', aspect_ratio: 'landscape', is_published: true, display_order: 20 });
    return;
  }
  const db = getSqliteDb();
  db.prepare('INSERT INTO gallery_assets (id, title_uz, caption_uz, media_type, media_url, source_type, aspect_ratio, is_published, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 20)')
    .run(id, input.title_uz, input.caption_uz || null, 'image', input.media_url, input.source_type, 'landscape');
}

export async function deleteGalleryAdmin(id: string) {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('gallery_assets').delete().eq('id', id);
    return;
  }
  const db = getSqliteDb();
  db.prepare('DELETE FROM gallery_assets WHERE id = ?').run(id);
}

export async function writeAuditLog(adminEmail: string, action: string, entityType: string, entityId?: string, details?: Record<string, unknown>) {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from('admin_audit_logs').insert({
      id: crypto.randomUUID(),
      admin_email: adminEmail,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      details: details || null,
    });
    return;
  }
  const db = tryGetSqliteDb();
  if (!db) return;
  db.prepare('INSERT INTO admin_audit_logs (id, admin_email, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)')
    .run(crypto.randomUUID(), adminEmail, action, entityType, entityId || null, details ? JSON.stringify(details) : null);
}

export async function listAuditLogsAdmin(limit = 50): Promise<AdminAuditLog[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(limit);
    return (data || []) as AdminAuditLog[];
  }
  const db = getSqliteDb();
  const rows = db.prepare('SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT ?').all(limit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    admin_email: String(r.admin_email),
    action: String(r.action),
    entity_type: String(r.entity_type),
    entity_id: r.entity_id ? String(r.entity_id) : null,
    details: parseJsonField<Record<string, unknown> | null>(r.details, null),
    created_at: String(r.created_at),
  }));
}

export async function updateNotificationJobStatus(referenceId: string, status: 'sent' | 'failed' | 'skipped', errorMsg?: string, messageId?: string) {
  const nowIso = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb
      .from('notification_jobs')
      .update({
        status,
        last_error: errorMsg || null,
        telegram_message_id: messageId || null,
        updated_at: nowIso,
      })
      .eq('reference_id', referenceId);
    return;
  }
  const db = tryGetSqliteDb();
  if (!db) return;
  db.prepare('UPDATE notification_jobs SET status = ?, attempts = attempts + 1, last_error = ?, telegram_message_id = ?, updated_at = ? WHERE reference_id = ?')
    .run(status, errorMsg || null, messageId || null, nowIso, referenceId);
}
