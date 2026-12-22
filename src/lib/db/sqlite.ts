import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';

let dbInstance: DatabaseSyncType | null = null;
let initialized = false;
let sqliteUnavailable = false;

function isServerlessEnv(): boolean {
  return Boolean(
    process.env.NETLIFY === 'true' ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.VERCEL === '1'
  );
}

function getTmpDataDir(): string {
  const tmpDataDir = path.join(os.tmpdir(), 'zigir-data');
  try {
    if (!fs.existsSync(tmpDataDir)) {
      fs.mkdirSync(tmpDataDir, { recursive: true });
    }
    return tmpDataDir;
  } catch {
    return os.tmpdir();
  }
}

function getDbPath(): string {
  if (isServerlessEnv()) {
    return path.join(getTmpDataDir(), 'zigir-preview.db');
  }
  const dir = path.join(process.cwd(), '.data');
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return path.join(dir, 'zigir-preview.db');
  } catch {
    return path.join(getTmpDataDir(), 'zigir-preview.db');
  }
}

export function getSqliteDb(): DatabaseSyncType {
  if (sqliteUnavailable) {
    throw new Error('SQLite runtime unavailable in this environment');
  }
  if (!dbInstance) {
    try {
      // Use process.getBuiltinModule so Turbopack/bundlers do not rewrite node:sqlite
      const sqliteMod =
        typeof process.getBuiltinModule === 'function'
          ? (process.getBuiltinModule('node:sqlite') as { DatabaseSync: typeof DatabaseSyncType } | undefined)
          : undefined;
      if (!sqliteMod?.DatabaseSync) {
        throw new Error('node:sqlite not available');
      }
      const { DatabaseSync } = sqliteMod;
      try {
        dbInstance = new DatabaseSync(getDbPath());
      } catch {
        dbInstance = new DatabaseSync(':memory:');
      }
      dbInstance.exec('PRAGMA foreign_keys = ON;');
      try {
        dbInstance.exec('PRAGMA journal_mode = WAL;');
      } catch {
        // :memory: or read-only WAL fallback
      }
    } catch (err) {
      sqliteUnavailable = true;
      throw err;
    }
  }
  if (!initialized) {
    initSqliteSchemaAndSeed(dbInstance);
    initialized = true;
  }
  return dbInstance;
}

export function tryGetSqliteDb(): DatabaseSyncType | null {
  try {
    return getSqliteDb();
  } catch {
    return null;
  }
}

function initSqliteSchemaAndSeed(db: DatabaseSyncType) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_roles (
      id TEXT PRIMARY KEY,
      name_uz TEXT NOT NULL,
      description_uz TEXT NOT NULL,
      permissions TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_profiles (
      id TEXT PRIMARY KEY,
      auth_user_id TEXT UNIQUE,
      email TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      role_id TEXT NOT NULL REFERENCES admin_roles(id),
      password_hash TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS business_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      business_name TEXT NOT NULL,
      founder_name TEXT NOT NULL,
      founder_title TEXT NOT NULL,
      founder_bio TEXT NOT NULL,
      founder_image_url TEXT,
      logo_url TEXT,
      slogan TEXT NOT NULL,
      secondary_slogans TEXT NOT NULL DEFAULT '[]',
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
      payment_methods TEXT NOT NULL DEFAULT '["operator_confirmation"]',
      hero_image_url TEXT,
      signature_image_url TEXT,
      ceremony_image_url TEXT,
      reservation_image_url TEXT,
      final_cta_image_url TEXT,
      ga4_measurement_id TEXT,
      meta_pixel_id TEXT,
      analytics_enabled INTEGER NOT NULL DEFAULT 0,
      is_temporarily_closed INTEGER NOT NULL DEFAULT 0,
      temporary_closure_note_uz TEXT,
      last_order_cutoff_minutes INTEGER NOT NULL DEFAULT 30,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS business_hours (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_of_week INTEGER NOT NULL UNIQUE CHECK (day_of_week BETWEEN 0 AND 6),
      day_name_uz TEXT NOT NULL,
      open_time TEXT NOT NULL DEFAULT '08:30',
      close_time TEXT NOT NULL DEFAULT '22:30',
      lunch_break_start TEXT,
      lunch_break_end TEXT,
      is_closed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS business_exceptions (
      id TEXT PRIMARY KEY,
      exception_date TEXT NOT NULL UNIQUE,
      title_uz TEXT NOT NULL,
      is_closed INTEGER NOT NULL DEFAULT 1,
      open_time TEXT,
      close_time TEXT,
      note_uz TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name_uz TEXT NOT NULL,
      description_uz TEXT,
      category_note_uz TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      slug TEXT NOT NULL UNIQUE,
      name_uz TEXT NOT NULL,
      alternative_names TEXT NOT NULL DEFAULT '[]',
      short_description_uz TEXT NOT NULL,
      full_description_uz TEXT,
      ingredients_uz TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL,
      image_source_type TEXT NOT NULL DEFAULT 'generated_illustration',
      price_uzs INTEGER CHECK (price_uzs IS NULL OR price_uzs > 0),
      price_type TEXT NOT NULL DEFAULT 'fixed',
      price_display_uz TEXT,
      measurement_unit_uz TEXT NOT NULL DEFAULT '1 porsiya',
      servings_count INTEGER,
      min_order_qty REAL NOT NULL DEFAULT 1,
      qty_step REAL NOT NULL DEFAULT 1,
      prep_time_minutes INTEGER,
      is_available INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      promo_badge_uz TEXT,
      promo_badge_expires_at TEXT,
      online_order_enabled INTEGER NOT NULL DEFAULT 0,
      phone_order_enabled INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      is_draft INTEGER NOT NULL DEFAULT 0,
      is_candidate INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      label_uz TEXT NOT NULL,
      unit_uz TEXT NOT NULL,
      price_uzs INTEGER CHECK (price_uzs IS NULL OR price_uzs > 0),
      price_display_uz TEXT,
      servings_count INTEGER,
      online_order_enabled INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      is_default INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_images (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      alt_uz TEXT NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'generated_illustration',
      is_primary INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS delivery_zones (
      id TEXT PRIMARY KEY,
      name_uz TEXT NOT NULL,
      estimated_minutes INTEGER,
      fee_uzs INTEGER,
      fee_note_uz TEXT NOT NULL DEFAULT 'Yetkazib berish narxi operator bilan kelishiladi.',
      is_active INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_ref TEXT NOT NULL UNIQUE,
      tracking_token TEXT NOT NULL UNIQUE,
      idempotency_key TEXT UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      delivery_method TEXT NOT NULL CHECK (delivery_method IN ('pickup', 'delivery')),
      delivery_address TEXT,
      landmark TEXT,
      requested_time_type TEXT NOT NULL DEFAULT 'asap',
      requested_time_value TEXT,
      customer_note TEXT,
      admin_note TEXT,
      subtotal_uzs INTEGER NOT NULL CHECK (subtotal_uzs > 0),
      delivery_fee_uzs INTEGER NOT NULL DEFAULT 0 CHECK (delivery_fee_uzs >= 0),
      collected_amount_uzs INTEGER NOT NULL DEFAULT 0 CHECK (collected_amount_uzs >= 0),
      is_paid INTEGER NOT NULL DEFAULT 0,
      payment_method TEXT NOT NULL DEFAULT 'operator_confirmation',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      variant_id TEXT REFERENCES product_variants(id) ON DELETE SET NULL,
      product_name_snapshot TEXT NOT NULL,
      variant_label_snapshot TEXT,
      unit_snapshot TEXT NOT NULL,
      unit_price_uzs_snapshot INTEGER NOT NULL CHECK (unit_price_uzs_snapshot > 0),
      quantity REAL NOT NULL CHECK (quantity > 0),
      line_total_uzs INTEGER NOT NULL CHECK (line_total_uzs > 0)
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      note_uz TEXT,
      changed_by TEXT NOT NULL DEFAULT 'system',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ceremony_inquiries (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      event_date TEXT NOT NULL,
      guest_count INTEGER NOT NULL CHECK (guest_count > 0),
      note TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      admin_note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_assets (
      id TEXT PRIMARY KEY,
      title_uz TEXT NOT NULL,
      caption_uz TEXT,
      media_type TEXT NOT NULL DEFAULT 'image',
      media_url TEXT NOT NULL,
      poster_url TEXT,
      source_type TEXT NOT NULL DEFAULT 'generated_illustration',
      aspect_ratio TEXT NOT NULL DEFAULT 'landscape',
      is_published INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      author_label_uz TEXT NOT NULL DEFAULT 'Mijoz fikri',
      quote_uz TEXT NOT NULL,
      source_label_uz TEXT NOT NULL DEFAULT 'Mijoz fikri',
      is_approved INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faq_items (
      id TEXT PRIMARY KEY,
      question_uz TEXT NOT NULL,
      answer_uz TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'original_photo',
      alt_uz TEXT,
      uploaded_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notification_jobs (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL DEFAULT 'telegram',
      event_type TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      telegram_message_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id TEXT PRIMARY KEY,
      admin_email TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedSqliteData(db);
}

function seedSqliteData(db: DatabaseSyncType) {
  const existing = db.prepare('SELECT id FROM business_settings WHERE id = 1').get();
  if (existing) return;

  const insertRole = db.prepare(
    'INSERT OR IGNORE INTO admin_roles (id, name_uz, description_uz, permissions) VALUES (?, ?, ?, ?)'
  );
  insertRole.run('owner', 'Ega (Bosh admin)', 'Tizimning barcha bo‘limlarini to‘liq boshqarish huquqi', '["*"]');
  insertRole.run('operator', 'Operator', 'Buyurtmalar, marosim so‘rovlari va yetkazib berishni boshqarish', '["orders:*","ceremonies:*","delivery:read"]');
  insertRole.run('content_manager', 'Kontent menejer', 'Taomlar, kategoriyalar, galereya, fikrlar va FAQ boshqaruvi', '["products:*","categories:*","gallery:*","media:*","testimonials:*","faq:*"]');

  db.prepare(`
    INSERT OR IGNORE INTO business_settings (
      id, business_name, founder_name, founder_title, founder_bio,
      founder_image_url, logo_url, slogan, secondary_slogans, description,
      address_full, landmark, alternative_landmark,
      primary_phone, delivery_phone, additional_phone_1, additional_phone_2, reservation_phone,
      yandex_maps_url, google_maps_url,
      instagram_main_url, instagram_main_handle, instagram_followers_display, instagram_posts_count,
      instagram_chef_url, instagram_chef_handle, yandex_rating_display,
      standard_prep_minutes, delivery_rules_uz,
      hero_image_url, signature_image_url, ceremony_image_url, reservation_image_url, final_cta_image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    1,
    'Urganch Zig‘ir Oshi Markazi',
    'Mansurbek Yusupov',
    'Urganch Zig‘ir Oshi Markazi asoschisi va bosh oshpazi',
    'Xorazmda mehmonni ochiq yuz, samimiy so‘z va to‘kin dasturxon bilan kutib olishadi. Urganch Zig‘ir Oshi Markazida ham ana shu mehmondo‘stlik an’analarini davom ettiramiz. Biz uchun osh shunchaki taom emas. U oila, do‘stlar va yaqinlarni bir dasturxon atrofida jamlaydigan milliy qadriyatdir. Har bir buyurtmaga alohida e’tibor, har bir dasturxonga Xorazm mehri.',
    '/images/chef-mansurbek.jpg',
    '/images/logo.png',
    'Xorazm mehri. Haqiqiy osh ta’mi.',
    JSON.stringify(['Maxsus retsept. O‘zgacha ta’m.', 'Qozondan dasturxoningizgacha.', 'Har donasida Xorazm mehri.', 'Bir lagan osh, bir dasturxon mehr.']),
    'Xushbo‘y zig‘ir yog‘i, dona-dona guruch va ishtaha ochar go‘sht. Buyurtmangiz asosida tayyorlangan yangi va issiq oshdan bahramand bo‘ling.',
    'Xorazm viloyati, Urganch, Shermatlar mahallasi, Mirishkorlar 5-berk ko‘chasi, 13.',
    'Urganch Eski mashina bozori ro‘parasi.',
    'Zapchast bozori ro‘parasi.',
    '+998 (97) 513-01-48',
    '+998 (77) 736-08-88',
    '+998 (88) 813-01-48',
    '+998 (97) 049-05-05',
    '+998 (97) 513-01-48',
    'https://yandex.uz/maps/org/zigir_oshi/164913556358/',
    'https://www.google.com/maps/search/?api=1&query=Urganch+Eski+mashina+bozori+Zigir+oshi',
    'https://www.instagram.com/urganch_zigir_palov/',
    '@urganch_zigir_palov',
    '59,4 ming kuzatuvchi',
    1346,
    'https://www.instagram.com/zigir.ustasi/',
    '@zigir.ustasi',
    '4,3 / 5',
    40,
    'Yetkazib berish narxi operator bilan kelishiladi.',
    '/images/zigir-osh.jpg',
    '/images/zigir-osh.jpg',
    '/images/toy-oshi-kazan.jpg',
    '/images/dasturxon-joy.jpg',
    '/images/chust-oshi.jpg'
  );

  const insertHour = db.prepare(
    'INSERT OR IGNORE INTO business_hours (day_of_week, day_name_uz, open_time, close_time, is_closed) VALUES (?, ?, ?, ?, ?)'
  );
  const days = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  days.forEach((d, idx) => insertHour.run(idx, d, '08:30', '22:30', 0));

  const insertCat = db.prepare(
    'INSERT OR IGNORE INTO categories (id, slug, name_uz, description_uz, category_note_uz, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)'
  );
  insertCat.run('11111111-1111-4111-8111-111111111101', 'milliy-oshlar', 'Milliy oshlar', 'Xorazm zig‘ir oshidan Vodiy Chust oshigacha an’anaviy palovlar', null, 1);
  insertCat.run('11111111-1111-4111-8111-111111111102', 'maxsus-taomlar', 'Maxsus taomlar', 'Dasturxoningizga o‘zgacha lazzat qo‘shadigan xo‘roz taomlari', null, 2);
  insertCat.run('11111111-1111-4111-8111-111111111103', 'marosim-oshlari', 'Marosim oshlari', 'To‘y, ziyofat va katta tadbirlar uchun katta qozonlarda osh', null, 3);
  insertCat.run('11111111-1111-4111-8111-111111111104', 'salatlar', 'Salatlar', 'Oshga hamroh bo‘ladigan yangi va ishtaha ochar salatlar', 'Salatlar narxi taxminan 10 000 – 15 000 so‘m. Aniq narxni buyurtma vaqtida bilib oling.', 4);
  insertCat.run('11111111-1111-4111-8111-111111111106', 'ichimliklar', 'Ichimliklar', 'Choylar, salqin suvlar va oshga mos tabiiy ichimliklar', null, 5);
  insertCat.run('11111111-1111-4111-8111-111111111105', 'qoshimchalar', 'Qo‘shimchalar', 'Qo‘shimcha mahsulotlar', null, 6);

  const insertProd = db.prepare(`
    INSERT OR IGNORE INTO products (
      id, category_id, slug, name_uz, alternative_names, short_description_uz, full_description_uz,
      image_url, image_source_type, price_uzs, price_type, price_display_uz,
      measurement_unit_uz, servings_count, prep_time_minutes, is_available, is_featured,
      promo_badge_uz, online_order_enabled, phone_order_enabled, is_published, is_draft, is_candidate, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const productsData: Array<Array<string | number | null>> = [
    ['22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'zigir-osh', 'Zig‘ir osh', '[]',
      'Haqiqiy Xorazm zig‘ir yog‘ida tayyorlangan xushbo‘y osh. Dona-dona guruch, go‘sht va sabzining betakror uyg‘unligi.',
      'Xorazm zig‘ir yog‘ining xushbo‘y ifori, dona-dona guruch va ishtaha ochar go‘sht bir laganda jam bo‘ladi. Har bir luqmada milliy oshimizning o‘zgacha ta’mini his eting.',
      '/images/zigir-osh.jpg', 'generated_illustration', 30000, 'fixed', '30 000 so‘m', '1 porsiya', 1, 40, 1, 1, 'Asosiy taomimiz', 1, 1, 1, 0, 0, 1],
    ['22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'devzira-palov', 'Devzira palov', '[]',
      'Devzira guruchining o‘ziga xos ta’mi, shirali go‘sht va sabzining yoqimli uyg‘unligi. To‘yimli palovni xush ko‘ruvchilar uchun ajoyib tanlov.',
      'Devzira guruchining o‘ziga xos ta’mi, shirali go‘sht va sabzining yoqimli uyg‘unligi. 1 kg (8 kishilik) variantini onlayn buyurtma qilishingiz, 0,5 kg va 1 porsiya variantlari narxini esa telefon orqali aniqlashtirishingiz mumkin.',
      '/images/devzira-palov.jpg', 'generated_illustration', 420000, 'variant', '420 000 so‘m', '1 kg', 8, 40, 1, 1, '8 kishilik', 1, 1, 1, 0, 0, 2],
    ['22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101', 'chust-oshi', 'Chust oshi', '[]',
      'Vodiydan Urganch dasturxoniga. Chust oshining o‘ziga xos ta’mi va xushbo‘y iforidan bahramand bo‘ling.',
      'Vodiydan Urganch dasturxoniga. 1 kilogrammlik buyurtma 8 kishiga mo‘ljallangan.',
      '/images/chust-oshi.jpg', 'generated_illustration', 420000, 'fixed', '420 000 so‘m', '1 kg', 8, 40, 1, 1, 'Vodiy ta’mi', 1, 1, 1, 0, 0, 3],
    ['22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101', 'lazer-palov', 'Lazer palov', '[]',
      'Uzun va dona-dona guruch, go‘sht hamda sabzining nafis uyg‘unligi. Oilaviy dasturxon uchun mazali tanlov.',
      'Uzun va dona-dona lazer guruchidan tayyorlangan oilaviy palov. 1 kilogrammlik buyurtma 8 kishiga mo‘ljallangan.',
      '/images/lazer-palov.jpg', 'generated_illustration', 330000, 'fixed', '330 000 so‘m', '1 kg', 8, 40, 1, 1, '8 kishilik', 1, 1, 1, 0, 0, 4],
    ['22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101', 'suzma-palov', 'Suzma palov', '[]',
      'O‘ziga xos tayyorlanish usuli va yoqimli ta’mi bilan ajralib turadigan milliy palov. Porsiyada ham, kilogramm hisobida ham buyurtma qilishingiz mumkin.',
      'Porsiyada ham, kilogramm hisobida ham buyurtma qilishingiz mumkin. Olib ketish mumkin.',
      '/images/suzma-palov.jpg', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Porsiya / kg', null, 40, 1, 0, 'Olib ketish mumkin', 0, 1, 1, 0, 0, 5],
    ['22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', 'achchiq-osh', 'Achchiq osh', '[]',
      'Achchiq ta’mni xush ko‘ruvchilar uchun maxsus tayyorlanadigan ishtaha ochar osh. Buyurtma tafsilotlarini telefon orqali kelishib oling.',
      'Achchiq ta’mni xush ko‘ruvchilar uchun maxsus tayyorlanadigan ishtaha ochar osh.',
      '/images/achchiq-osh.jpg', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Buyurtma asosida', null, 40, 1, 0, 'Achchiq', 0, 1, 1, 0, 0, 6],
    ['22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111101', 'toshkent-oshi', 'Toshkent oshi', '[]',
      'Toshkent oshining o‘ziga xos lazzatini Urganchda tatib ko‘ring. Yaqinlaringiz bilan baham ko‘rishga munosib dasturxon taomi.',
      'Toshkent oshining o‘ziga xos lazzatini Urganchda tatib ko‘ring.',
      '/images/toshkent-oshi.jpg', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Buyurtma asosida', null, 40, 1, 0, null, 0, 1, 1, 0, 0, 7],
    ['22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111103', 'toy-oshi', 'To‘y oshi', '[]',
      'To‘y, ziyofat va marosimlaringiz uchun katta qozonlarda tayyorlanadigan milliy osh. Mehmonlar soni, taom miqdori va xizmat tafsilotlarini oldindan kelishib olamiz.',
      'To‘y, ziyofat va marosimlaringiz uchun katta qozonlarda tayyorlanadigan milliy osh. Tayyorlanish vaqti va narx mehmonlar soniga qarab alohida kelishiladi.',
      '/images/toy-oshi.jpg', 'generated_illustration', null, 'negotiated', 'Kelishilgan narxda', 'Katta qozon', null, null, 1, 0, 'Marosimlar uchun', 0, 1, 1, 0, 0, 8],
    ['22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111102', 'jizli-yurt-xorozi', 'Jizli / Ijjonli yurt xo‘rozi', '["Jaydari xo‘roz"]',
      'Dumba bilan tayyorlanadigan yurt xo‘rozi. Go‘shtli taomlarni xush ko‘ruvchilar uchun o‘ziga xos va serlazzat tanlov.',
      'Dumba bilan tayyorlanadigan yurt xo‘rozi (Jaydari xo‘roz). 1 kg narxi 150 000 so‘m. Buyurtma vazni va mavjudligini telefon orqali aniqlashtiring.',
      '/images/jizli-xoroz.jpg', 'generated_illustration', 150000, 'fixed', '150 000 so‘m', '1 kg', null, null, 1, 0, 'Maxsus taom', 0, 1, 1, 0, 0, 9],
    ['22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111102', 'shappik-xoroz', 'Shappik xo‘roz', '[]',
      'Zig‘ir palov bilan birga buyurtma qilish mumkin bo‘lgan maxsus xo‘roz taomi. Dasturxoningizga o‘zgacha lazzat qo‘shing.',
      'Zig‘ir palov bilan birga buyurtma qilish mumkin bo‘lgan maxsus xo‘roz taomi.',
      '/images/shappik-xoroz.jpg', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Buyurtma asosida', null, null, 1, 0, null, 0, 1, 1, 0, 0, 10],
    ['22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111104', 'achichuk', 'Achichuk', '["Shakarob"]',
      'Oshga hamroh bo‘ladigan yengil va ishtaha ochar an’anaviy salat.',
      'Oshga hamroh bo‘ladigan yengil va ishtaha ochar an’anaviy salat (Shakarob). Salatlar narxi taxminan 10 000 – 15 000 so‘m.',
      '/images/achichuk.jpg', 'generated_illustration', null, 'estimated_range', 'Narxini aniqlang', '1 porsiya', null, 10, 1, 0, null, 0, 1, 1, 0, 0, 11],
    ['22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111104', 'suzma', 'Suzma', '[]',
      'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma.',
      'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma. Salatlar narxi taxminan 10 000 – 15 000 so‘m.',
      '/images/suzma.jpg', 'generated_illustration', null, 'estimated_range', 'Narxini aniqlang', '1 porsiya', null, 5, 1, 0, null, 0, 1, 1, 0, 0, 12],
    ['22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111104', 'tuzlamalar', 'Tuzlamalar', '[]',
      'Oshning ta’mini to‘ldiradigan ishtaha ochar tuzlamalar.',
      'Oshning ta’mini to‘ldiradigan ishtaha ochar tuzlamalar. Salatlar narxi taxminan 10 000 – 15 000 so‘m.',
      '/images/tuzlamalar.jpg', 'generated_illustration', null, 'estimated_range', 'Narxini aniqlang', '1 porsiya', null, 5, 1, 0, null, 0, 1, 1, 0, 0, 13],
    ['22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111104', 'mavsumiy-salatlar', 'Mavsumiy salatlar', '[]',
      'Mavsumga qarab o‘zgarib turadigan salatlar assortimentidan o‘zingizga yoqqanini tanlang.',
      'Mavsumga qarab o‘zgarib turadigan salatlar assortimenti. Salatlar narxi taxminan 10 000 – 15 000 so‘m.',
      '/images/mavsumiy-salatlar.jpg', 'generated_illustration', null, 'estimated_range', 'Narxini aniqlang', '1 porsiya', null, 10, 1, 0, null, 0, 1, 1, 0, 0, 14],
    // Ichimliklar (9 drinks)
    ['22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111106', 'kok-choy', 'Ko‘k choy (choynak)', '[]',
      'Xushbo‘y ko‘k choy, issiq osh bilan dasturxon ko‘rki.',
      'An’anaviy choynakda damlangan ko‘k choy.',
      '/images/choy.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '1 choynak', null, 5, 1, 0, 'Choy', 0, 1, 1, 0, 0, 15],
    ['22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111106', 'qora-choy', 'Qora choy (choynak)', '[]',
      'An’anaviy qora choy, issiq choynakda tortiladi.',
      'Xushbo‘y qora choy, issiq choynakda.',
      '/images/choy.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '1 choynak', null, 5, 1, 0, 'Choy', 0, 1, 1, 0, 0, 16],
    ['22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111106', 'limonli-choy', 'Limonli choy', '[]',
      'Yangi limon bo‘laklari bilan xushbo‘y choy.',
      'Limonli issiq choy, choynakda tortiladi.',
      '/images/choy.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '1 choynak', null, 5, 1, 0, 'Choy', 0, 1, 1, 0, 0, 17],
    ['22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111106', 'gazsiz-suv', 'Gazsiz suv (0.5L / 1.5L)', '[]',
      'Toza ichimlik suvi, 0.5L va 1.5L idishlarda.',
      'Toza gazsiz ichimlik suvi.',
      '/images/suv.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '0.5L / 1.5L', null, null, 1, 0, null, 0, 1, 1, 0, 0, 18],
    ['22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111106', 'gazli-mineral-suv', 'Gazli mineral suv (Chortoq / Hydrolife)', '[]',
      'Salqin gazli mineral suv, 0.5L va 1.5L hajmlarda.',
      'Chortoq yoki Hydrolife gazli mineral suvi.',
      '/images/suv.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '0.5L / 1.5L', null, null, 1, 0, null, 0, 1, 1, 0, 0, 19],
    ['22222222-2222-4222-8222-222222222226', '11111111-1111-4111-8111-111111111106', 'gazli-ichimliklar', 'Coca-Cola / Fanta / Sprite (0.5L / 1.5L)', '[]',
      'Salqin gazli ichimliklar assortimenti.',
      'Coca-Cola, Fanta yoki Sprite (0.5L / 1.5L).',
      '/images/kompot.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '0.5L / 1.5L', null, null, 1, 0, null, 0, 1, 1, 0, 0, 20],
    ['22222222-2222-4222-8222-222222222227', '11111111-1111-4111-8111-111111111106', 'ayron', 'Ayron (stakan / grafin)', '[]',
      'Oshni hazm qilishga yordam beruvchi salqin tabiiy ayron.',
      'Stakan yoki grafinda tortiladigan salqin ayron.',
      '/images/ayron.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', 'Stakan / grafin', null, null, 1, 0, 'Tabiiy', 0, 1, 1, 0, 0, 21],
    ['22222222-2222-4222-8222-222222222228', '11111111-1111-4111-8111-111111111106', 'uy-kompoti', 'Uy kompoti (quruq meva / olcha)', '[]',
      'Quruq mevalar va olchadan tayyorlangan uy kompoti.',
      'Quruq meva yoki olchadan tayyorlangan mazali uy kompoti.',
      '/images/kompot.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '1 grafin', null, null, 1, 0, 'Tabiiy', 0, 1, 1, 0, 0, 22],
    ['22222222-2222-4222-8222-222222222229', '11111111-1111-4111-8111-111111111106', 'tabiiy-sharbat', 'Tabiiy sharbat (1L)', '[]',
      'Turli mevalardan tabiiy sharbat, 1 litrlik qadoqda.',
      '1 litrlik tabiiy meva sharbati.',
      '/images/sharbat.jpg', 'generated_illustration', null, 'on_request', 'Narxini aniqlang', '1L', null, null, 1, 0, null, 0, 1, 1, 0, 0, 23],
    // Candidates
    ['22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111102', 'sariyogda-tayyorlangan-xoroz', 'Sariyog‘da tayyorlangan xo‘roz', '[]',
      'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanishi kutilmoqda.',
      null, '/images/yurt-xorozi.jpg', 'temporary_placeholder', null, 'on_request', 'Tasdiqlanmagan', 'Aniqlanmagan', null, null, 0, 0, 'Qoralama', 0, 0, 0, 1, 1, 15],
    ['22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111102', 'sulgun-yovvoyi-xoroz', 'Sulg‘un — yovvoyi xo‘roz', '[]',
      'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanishi kutilmoqda.',
      null, '/images/yurt-xorozi.jpg', 'temporary_placeholder', null, 'on_request', 'Tasdiqlanmagan', 'Aniqlanmagan', null, null, 0, 0, 'Qoralama', 0, 0, 0, 1, 1, 16],
  ];

  for (const row of productsData) {
    insertProd.run(...row);
  }

  const insertVar = db.prepare(`
    INSERT OR IGNORE INTO product_variants (id, product_id, label_uz, unit_uz, price_uzs, price_display_uz, servings_count, online_order_enabled, is_available, is_default, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertVar.run('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '1 kg (Tasdiqlangan)', '1 kg', 420000, '420 000 so‘m', 8, 1, 1, 1, 1);
  insertVar.run('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222202', '0,5 kg', '0,5 kg', null, 'Narxini telefon orqali aniqlang', null, 0, 1, 0, 2);
  insertVar.run('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222202', '1 porsiya', '1 porsiya', null, 'Narxini telefon orqali aniqlang', 1, 0, 1, 0, 3);
  insertVar.run('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222205', 'Porsiya', '1 porsiya', null, 'Buyurtma asosida', 1, 0, 1, 1, 1);
  insertVar.run('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222205', 'Kilogramm', '1 kg', null, 'Buyurtma asosida', null, 0, 1, 0, 2);

  const insertZone = db.prepare(
    'INSERT OR IGNORE INTO delivery_zones (id, name_uz, estimated_minutes, fee_uzs, fee_note_uz, is_active, display_order) VALUES (?, ?, ?, ?, ?, 1, ?)'
  );
  insertZone.run('44444444-4444-4444-8444-444444444401', 'Urganch shahri', null, null, 'Yetkazib berish narxi operator bilan kelishiladi.', 1);
  insertZone.run('44444444-4444-4444-8444-444444444402', 'Urganch tumani va atrof hududlar', null, null, 'Yetkazib berish narxi va vaqti operator bilan kelishiladi.', 2);

  const insertGal = db.prepare(
    'INSERT OR IGNORE INTO gallery_assets (id, title_uz, caption_uz, media_type, media_url, source_type, aspect_ratio, is_published, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)'
  );
  insertGal.run('55555555-5555-4555-8555-555555555501', 'Haqiqiy Xorazm zig‘ir oshi', 'Xushbo‘y zig‘ir yog‘i va dona-dona guruch uyg‘unligi', 'image', '/images/zigir-osh.jpg', 'generated_illustration', 'landscape', 1);
  insertGal.run('55555555-5555-4555-8555-555555555502', 'Qozon boshidagi mahorat', 'Har bir qozon alohida mehr bilan damlanadi', 'image', '/images/osh-ustasi-kazan.jpg', 'generated_illustration', 'portrait', 2);
  insertGal.run('55555555-5555-4555-8555-555555555503', 'Devzira palov laganda', '8 kishilik oilaviy va do‘stlar davrasi uchun', 'image', '/images/devzira-palov.jpg', 'generated_illustration', 'square', 3);
  insertGal.run('55555555-5555-4555-8555-555555555504', 'Katta qozonda marosim oshi', 'To‘y va ziyofatlar uchun maxsus tayyorlanish', 'image', '/images/toy-oshi-kazan.jpg', 'generated_illustration', 'landscape', 4);
  insertGal.run('55555555-5555-4555-8555-555555555505', 'Chust oshi qozonda', 'Vodiydan Urganch dasturxoniga', 'image', '/images/chust-oshi.jpg', 'generated_illustration', 'square', 5);
  insertGal.run('55555555-5555-4555-8555-555555555506', 'Mehmondo‘st dasturxon', 'Urganch Zig‘ir Oshi Markazi muhiti', 'image', '/images/dasturxon-joy.jpg', 'generated_illustration', 'landscape', 6);

  const insertTest = db.prepare(
    'INSERT OR IGNORE INTO testimonials (id, author_label_uz, quote_uz, source_label_uz, is_approved, display_order) VALUES (?, ?, ?, ?, 1, ?)'
  );
  insertTest.run('66666666-6666-4666-8666-666666666601', 'Mijoz fikri', 'Palovga gap yo‘q, hammaning palovidan zo‘r, haqiqiy zig‘ir osh shu yerda!', 'Mijoz fikri', 1);
  insertTest.run('66666666-6666-4666-8666-666666666602', 'Mijoz fikri', 'Dim zo‘r palov, chiqonlarimiz bilan borib yeymiz hamisha, juda zo‘r!', 'Mijoz fikri', 2);

  const insertFaq = db.prepare(
    'INSERT OR IGNORE INTO faq_items (id, question_uz, answer_uz, is_published, display_order) VALUES (?, ?, ?, 1, ?)'
  );
  const faqs = [
    ['77777777-7777-4777-8777-777777777701', 'Osh qancha vaqtda tayyor bo‘ladi?', 'Buyurtma asosidagi oshlarimiz 40 daqiqada tayyorlanadi. Katta marosimlar va maxsus taomlar uchun tayyorlanish vaqtini oldindan kelishib olamiz.', 1],
    ['77777777-7777-4777-8777-777777777702', 'Zig‘ir oshning bir porsiyasi qancha?', 'Zig‘ir oshning bir porsiyasi 30 000 so‘m.', 2],
    ['77777777-7777-4777-8777-777777777703', 'Bir kilogramm osh necha kishiga yetadi?', 'Devzira palov, Chust oshi va Lazer palovning 1 kilogrammlik buyurtmasi 8 kishiga mo‘ljallangan.', 3],
    ['77777777-7777-4777-8777-777777777704', 'Yarim kilogramm osh buyurtma qilish mumkinmi?', 'Devzira palovning yarim kilogrammlik va porsiyali variantlari mavjud. Narxini +998 (97) 513-01-48 raqami orqali aniqlashtiring.', 4],
    ['77777777-7777-4777-8777-777777777705', 'Yetkazib berish xizmati bormi?', 'Ha, yetkazib berish xizmati mavjud. Hududingiz, yetkazib berish narxi va vaqtini +998 (77) 736-08-88 raqami orqali aniqlashtiring.', 5],
    ['77777777-7777-4777-8777-777777777706', 'Oshni olib ketish mumkinmi?', 'Ha, buyurtmangizni oldindan kelishib, osh markazimizdan olib ketishingiz mumkin.', 6],
    ['77777777-7777-4777-8777-777777777707', 'To‘y va marosimlarga osh tayyorlaysizmi?', 'Ha, katta qozonlarda marosimlar uchun osh tayyorlaymiz. Mehmonlar soni va narxni oldindan kelishib olamiz.', 7],
    ['77777777-7777-4777-8777-777777777708', 'Joy band qilish mumkinmi?', 'Ha, joy band qilish uchun +998 (97) 513-01-48 raqamiga qo‘ng‘iroq qiling.', 8],
    ['77777777-7777-4777-8777-777777777709', 'Qayerda joylashgansiz?', 'Urganch, Shermatlar mahallasi, Mirishkorlar 5-berk ko‘chasi, 13. Eski mashina bozori ro‘parasida joylashganmiz.', 9],
    ['77777777-7777-4777-8777-777777777710', 'Ish vaqtingiz qanday?', 'Har kuni soat 08:30 dan 22:30 gacha ishlaymiz.', 10],
    ['77777777-7777-4777-8777-777777777711', 'Maxsus taomlar narxini qanday bilsam bo‘ladi?', 'Maxsus taomlar va kelishilgan narxdagi buyurtmalar uchun +998 (97) 513-01-48 raqami orqali bog‘laning.', 11],
  ] as const;
  for (const f of faqs) {
    insertFaq.run(f[0], f[1], f[2], f[3]);
  }
}
