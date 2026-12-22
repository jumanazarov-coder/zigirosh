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
    CREATE TABLE IF NOT EXISTS admin_roles (id TEXT PRIMARY KEY,
      name_uz TEXT NOT NULL,
      description_uz TEXT NOT NULL,
      permissions TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS admin_profiles (id TEXT PRIMARY KEY,
      auth_user_id TEXT UNIQUE,
      email TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      role_id TEXT NOT NULL REFERENCES admin_roles(id),
      password_hash TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS business_settings (id INTEGER PRIMARY KEY CHECK (id = 1),
      business_name TEXT NOT NULL,
      founder_name TEXT NOT NULL,
      founder_title TEXT NOT NULL,
      founder_bio TEXT NOT NULL,
      founder_image_url TEXT,
      logo_url TEXT,
      slogan TEXT NOT NULL,
      secondary_slogans TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'Özbekiston',
      region TEXT NOT NULL DEFAULT 'Xorazm viloyati',
      locality TEXT NOT NULL DEFAULT 'Urganç',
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
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS business_hours (id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_of_week INTEGER NOT NULL UNIQUE CHECK (day_of_week BETWEEN 0 AND 6),
      day_name_uz TEXT NOT NULL,
      open_time TEXT NOT NULL DEFAULT '08:30',
      close_time TEXT NOT NULL DEFAULT '22:30',
      lunch_break_start TEXT,
      lunch_break_end TEXT,
      is_closed INTEGER NOT NULL DEFAULT 0);

    CREATE TABLE IF NOT EXISTS business_exceptions (id TEXT PRIMARY KEY,
      exception_date TEXT NOT NULL UNIQUE,
      title_uz TEXT NOT NULL,
      is_closed INTEGER NOT NULL DEFAULT 1,
      open_time TEXT,
      close_time TEXT,
      note_uz TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name_uz TEXT NOT NULL,
      description_uz TEXT,
      category_note_uz TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY,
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
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS product_variants (id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      label_uz TEXT NOT NULL,
      unit_uz TEXT NOT NULL,
      price_uzs INTEGER CHECK (price_uzs IS NULL OR price_uzs > 0),
      price_display_uz TEXT,
      servings_count INTEGER,
      online_order_enabled INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      is_default INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0);

    CREATE TABLE IF NOT EXISTS product_images (id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      alt_uz TEXT NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'generated_illustration',
      is_primary INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS delivery_zones (id TEXT PRIMARY KEY,
      name_uz TEXT NOT NULL,
      estimated_minutes INTEGER,
      fee_uzs INTEGER,
      fee_note_uz TEXT NOT NULL DEFAULT 'Yetkazib beriş narxi operator bilan kelişiladi.',
      is_active INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0);

    CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY,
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
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS order_items (id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      variant_id TEXT REFERENCES product_variants(id) ON DELETE SET NULL,
      product_name_snapshot TEXT NOT NULL,
      variant_label_snapshot TEXT,
      unit_snapshot TEXT NOT NULL,
      unit_price_uzs_snapshot INTEGER NOT NULL CHECK (unit_price_uzs_snapshot > 0),
      quantity REAL NOT NULL CHECK (quantity > 0),
      line_total_uzs INTEGER NOT NULL CHECK (line_total_uzs > 0));

    CREATE TABLE IF NOT EXISTS order_status_history (id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      note_uz TEXT,
      changed_by TEXT NOT NULL DEFAULT 'system',
      created_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS ceremony_inquiries (id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      event_date TEXT NOT NULL,
      guest_count INTEGER NOT NULL CHECK (guest_count > 0),
      note TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      admin_note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS gallery_assets (id TEXT PRIMARY KEY,
      title_uz TEXT NOT NULL,
      caption_uz TEXT,
      media_type TEXT NOT NULL DEFAULT 'image',
      media_url TEXT NOT NULL,
      poster_url TEXT,
      source_type TEXT NOT NULL DEFAULT 'generated_illustration',
      aspect_ratio TEXT NOT NULL DEFAULT 'landscape',
      is_published INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS testimonials (id TEXT PRIMARY KEY,
      author_label_uz TEXT NOT NULL DEFAULT 'Mijoz fikri',
      quote_uz TEXT NOT NULL,
      source_label_uz TEXT NOT NULL DEFAULT 'Mijoz fikri',
      is_approved INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS faq_items (id TEXT PRIMARY KEY,
      question_uz TEXT NOT NULL,
      answer_uz TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS media_assets (id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'original_photo',
      alt_uz TEXT,
      uploaded_by TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS notification_jobs (id TEXT PRIMARY KEY,
      channel TEXT NOT NULL DEFAULT 'telegram',
      event_type TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      telegram_message_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')));

    CREATE TABLE IF NOT EXISTS admin_audit_logs (id TEXT PRIMARY KEY,
      admin_email TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')));
  `);

  seedSqliteData(db);
}

function seedSqliteData(db: DatabaseSyncType) {
  const existing = db.prepare('SELECT id FROM business_settings WHERE id = 1').get();
  if (existing) return;

  const insertRole = db.prepare(
    'INSERT OR IGNORE INTO admin_roles (id, name_uz, description_uz, permissions) VALUES (?, ?, ?, ?)'
  );
  insertRole.run('owner', 'Ega (Boş admin)', 'Tizimning barça bölimlarini töliq boşqariş huquqi', '["*"]');
  insertRole.run('operator', 'Operator', 'Buyurtmalar, marosim sörovlari va yetkazib berişni boşqariş', '["orders:*","ceremonies:*","delivery:read"]');
  insertRole.run('content_manager', 'Kontent menejer', 'Taomlar, kategoriyalar, galereya, fikrlar va FAQ boşqaruvi', '["products:*","categories:*","gallery:*","media:*","testimonials:*","faq:*"]');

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
    'Urganç Ziğir Oşi Markazi',
    'Mansurbek Yusupov',
    'Urganç Ziğir Oşi Markazi asosçisi va boş oşpazi',
    'Xorazmda mehmonni oçiq yuz, samimiy söz va tökin dasturxon bilan kutib olişadi. Urganç Ziğir Oşi Markazida ham ana şu mehmondöstlik anʼanalarini davom ettiramiz. Biz uçun oş şunçaki taom emas. U oila, döstlar va yaqinlarni bir dasturxon atrofida jamlaydigan milliy qadriyatdir. Har bir buyurtmaga alohida eʼtibor, har bir dasturxonga Xorazm mehri.',
    '/images/chef-mansurbek.webp',
    '/images/logo.png',
    'Xorazm mehri. Haqiqiy oş taʼmi.',
    JSON.stringify(['Maxsus retsept. Özgaça taʼm.', 'Qozondan dasturxoningizgaça.', 'Har donasida Xorazm mehri.', 'Bir lagan oş, bir dasturxon mehr.']),
    'Xuşböy ziğir yoği, dona-dona guruç va iştaha oçar göşt. Buyurtmangiz asosida tayyorlangan yangi va issiq oşdan bahramand böling.',
    'Xorazm viloyati, Urganç, Şermatlar mahallasi, Mirişkorlar 5-berk köçasi, 13.',
    'Urganç Eski maşina bozori röparasi.',
    'Zapçast bozori röparasi.',
    '+998 (97) 513-01-48',
    '+998 (77) 736-08-88',
    '+998 (88) 813-01-48',
    '+998 (97) 049-05-05',
    '+998 (97) 513-01-48',
    'https://yandex.uz/maps/org/zigir_oshi/164913556358/',
    'https://www.google.com/maps/search/?api=1&query=Urganch+Eski+mashina+bozori+Zigir+oshi',
    'https://www.instagram.com/urganch_zigir_palov/',
    '@urganch_zigir_palov',
    '59,4 ming kuzatuvçi',
    1346,
    'https://www.instagram.com/zigir.ustasi/',
    '@zigir.ustasi',
    '4,3 / 5',
    40,
    'Yetkazib beriş narxi operator bilan kelişiladi.',
    '/images/zigir-osh.webp',
    '/images/zigir-osh.webp',
    '/images/toy-oshi-kazan.webp',
    '/images/dasturxon-joy.webp',
    '/images/chust-oshi.webp'
  );

  const insertHour = db.prepare(
    'INSERT OR IGNORE INTO business_hours (day_of_week, day_name_uz, open_time, close_time, is_closed) VALUES (?, ?, ?, ?, ?)'
  );
  const days = ['Yakşanba', 'Duşanba', 'Seşanba', 'Çorşanba', 'Payşanba', 'Juma', 'Şanba'];
  days.forEach((d, idx) => insertHour.run(idx, d, '08:30', '22:30', 0));

  const insertCat = db.prepare(
    'INSERT OR IGNORE INTO categories (id, slug, name_uz, description_uz, category_note_uz, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)'
  );
  insertCat.run('11111111-1111-4111-8111-111111111101', 'milliy-oshlar', 'Milliy oşlar', 'Xorazm ziğir oşidan Vodiy Çust oşigaça anʼanaviy palovlar', null, 1);
  insertCat.run('11111111-1111-4111-8111-111111111102', 'maxsus-taomlar', 'Maxsus taomlar', 'Dasturxoningizga özgaça lazzat qöşadigan xöroz taomlari', null, 2);
  insertCat.run('11111111-1111-4111-8111-111111111103', 'marosim-oshlari', 'Marosim oşlari', 'Töy, ziyofat va katta tadbirlar uçun katta qozonlarda oş', null, 3);
  insertCat.run('11111111-1111-4111-8111-111111111104', 'salatlar', 'Salatlar', 'Oşga hamroh böladigan yangi va iştaha oçar salatlar', 'Salatlar narxi taxminan 10 000 – 15 000 söm. Aniq narxni buyurtma vaqtida bilib oling.', 4);
  insertCat.run('11111111-1111-4111-8111-111111111106', 'ichimliklar', 'Içimliklar', 'Çoylar, salqin suvlar va oşga mos tabiiy içimliklar', null, 5);
  insertCat.run('11111111-1111-4111-8111-111111111105', 'qoshimchalar', 'Qöşimçalar', 'Qöşimça mahsulotlar', null, 6);

  const insertProd = db.prepare(`
    INSERT OR IGNORE INTO products (
      id, category_id, slug, name_uz, alternative_names, short_description_uz, full_description_uz,
      image_url, image_source_type, price_uzs, price_type, price_display_uz,
      measurement_unit_uz, servings_count, prep_time_minutes, is_available, is_featured,
      promo_badge_uz, online_order_enabled, phone_order_enabled, is_published, is_draft, is_candidate, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const productsData: Array<Array<string | number | null>> = [
    ['22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'zigir-osh', 'Ziğir oş', '[]',
      'Haqiqiy Xorazm ziğir yoğida tayyorlangan xuşböy oş. Dona-dona guruç, göşt va sabzining betakror uyğunligi.',
      'Xorazm ziğir yoğining xuşböy ifori, dona-dona guruç va iştaha oçar göşt bir laganda jam böladi. Har bir luqmada milliy oşimizning özgaça taʼmini his eting.',
      '/images/zigir-osh.webp', 'generated_illustration', 30000, 'fixed', '30 000 söm', '1 porsiya', 1, 40, 1, 1, 'Asosiy taomimiz', 1, 1, 1, 0, 0, 1],
    ['22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'devzira-palov', 'Devzira palov', '[]',
      'Devzira guruçining öziga xos taʼmi, şirali göşt va sabzining yoqimli uyğunligi. Töyimli palovni xuş köruvçilar uçun ajoyib tanlov.',
      'Devzira guruçining öziga xos taʼmi, şirali göşt va sabzining yoqimli uyğunligi. 1 kg (8 kişilik) variantini onlayn buyurtma qilişingiz, 0,5 kg va 1 porsiya variantlari narxini esa telefon orqali aniqlaştirişingiz mumkin.',
      '/images/devzira-palov.webp', 'generated_illustration', 420000, 'variant', '420 000 söm', '1 kg', 8, 40, 1, 1, '8 kişilik', 1, 1, 1, 0, 0, 2],
    ['22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101', 'chust-oshi', 'Çust oşi', '[]',
      'Vodiydan Urganç dasturxoniga. Çust oşining öziga xos taʼmi va xuşböy iforidan bahramand böling.',
      'Vodiydan Urganç dasturxoniga. 1 kilogrammlik buyurtma 8 kişiga möljallangan.',
      '/images/chust-oshi.webp', 'generated_illustration', 420000, 'fixed', '420 000 söm', '1 kg', 8, 40, 1, 1, 'Vodiy taʼmi', 1, 1, 1, 0, 0, 3],
    ['22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101', 'lazer-palov', 'Lazer palov', '[]',
      'Uzun va dona-dona guruç, göşt hamda sabzining nafis uyğunligi. Oilaviy dasturxon uçun mazali tanlov.',
      'Uzun va dona-dona lazer guruçidan tayyorlangan oilaviy palov. 1 kilogrammlik buyurtma 8 kişiga möljallangan.',
      '/images/lazer-palov.webp', 'generated_illustration', 330000, 'fixed', '330 000 söm', '1 kg', 8, 40, 1, 1, '8 kişilik', 1, 1, 1, 0, 0, 4],
    ['22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101', 'suzma-palov', 'Suzma palov', '[]',
      'Öziga xos tayyorlaniş usuli va yoqimli taʼmi bilan ajralib turadigan milliy palov. Porsiyada ham, kilogramm hisobida ham buyurtma qilişingiz mumkin.',
      'Porsiyada ham, kilogramm hisobida ham buyurtma qilişingiz mumkin. Olib ketiş mumkin.',
      '/images/suzma-palov.webp', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Porsiya / kg', null, 40, 1, 0, 'Olib ketiş mumkin', 0, 1, 1, 0, 0, 5],
    ['22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', 'achchiq-osh', 'Aççiq oş', '[]',
      'Aççiq taʼmni xuş köruvçilar uçun maxsus tayyorlanadigan iştaha oçar oş. Buyurtma tafsilotlarini telefon orqali kelişib oling.',
      'Aççiq taʼmni xuş köruvçilar uçun maxsus tayyorlanadigan iştaha oçar oş.',
      '/images/achchiq-osh.webp', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Buyurtma asosida', null, 40, 1, 0, 'Aççiq', 0, 1, 1, 0, 0, 6],
    ['22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111101', 'toshkent-oshi', 'Toşkent oşi', '[]',
      'Toşkent oşining öziga xos lazzatini Urgançda tatib köring. Yaqinlaringiz bilan baham körişga munosib dasturxon taomi.',
      'Toşkent oşining öziga xos lazzatini Urgançda tatib köring.',
      '/images/toshkent-oshi.webp', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Buyurtma asosida', null, 40, 1, 0, null, 0, 1, 1, 0, 0, 7],
    ['22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111103', 'toy-oshi', 'Töy oşi', '[]',
      'Töy, ziyofat va marosimlaringiz uçun katta qozonlarda tayyorlanadigan milliy oş. Mehmonlar soni, taom miqdori va xizmat tafsilotlarini oldindan kelişib olamiz.',
      'Töy, ziyofat va marosimlaringiz uçun katta qozonlarda tayyorlanadigan milliy oş. Tayyorlaniş vaqti va narx mehmonlar soniga qarab alohida kelişiladi.',
      '/images/toy-oshi.webp', 'generated_illustration', null, 'negotiated', 'Kelişilgan narxda', 'Katta qozon', null, null, 1, 0, 'Marosimlar uçun', 0, 1, 1, 0, 0, 8],
    ['22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111102', 'jizli-yurt-xorozi', 'Jizli / Ijjonli yurt xörozi', '["Jaydari xöroz"]',
      'Dumba bilan tayyorlanadigan yurt xörozi. Göştli taomlarni xuş köruvçilar uçun öziga xos va serlazzat tanlov.',
      'Dumba bilan tayyorlanadigan yurt xörozi (Jaydari xöroz). 1 kg narxi 150 000 söm. Buyurtma vazni va mavjudligini telefon orqali aniqlaştiring.',
      '/images/jizli-xoroz.webp', 'generated_illustration', 150000, 'fixed', '150 000 söm', '1 kg', null, null, 1, 0, 'Maxsus taom', 0, 1, 1, 0, 0, 9],
    ['22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111102', 'shappik-xoroz', 'Şappik xöroz', '[]',
      'Ziğir palov bilan birga buyurtma qiliş mumkin bölgan maxsus xöroz taomi. Dasturxoningizga özgaça lazzat qöşing.',
      'Ziğir palov bilan birga buyurtma qiliş mumkin bölgan maxsus xöroz taomi.',
      '/images/shappik-xoroz.webp', 'generated_illustration', null, 'on_request', 'Buyurtma asosida', 'Buyurtma asosida', null, null, 1, 0, null, 0, 1, 1, 0, 0, 10],
    ['22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111104', 'achichuk', 'Açiq-çuçuk', '["Şakarob"]',
      'Oşga hamroh böladigan yengil va iştaha oçar anʼanaviy salat.',
      'Oşga hamroh böladigan yengil va iştaha oçar anʼanaviy salat (Şakarob). Salatlar narxi taxminan 10 000 – 15 000 söm.',
      '/images/achichuk.webp', 'generated_illustration', null, 'estimated_range', 'Narxini aniqlang', '1 porsiya', null, 10, 1, 0, null, 0, 1, 1, 0, 0, 11],
    ['22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111104', 'suzma', 'Suzma', '[]',
      'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma.',
      'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma. Salatlar narxi taxminan 10 000 – 15 000 söm.',
      '/images/suzma.webp', 'generated_illustration', null, 'estimated_range', 'Narxini aniqlang', '1 porsiya', null, 5, 1, 0, null, 0, 1, 1, 0, 0, 12],
    ['22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111104', 'tuzlamalar', 'Tuzlamalar', '[]',
      'Oşning taʼmini töldiradigan iştaha oçar tuzlamalar.',
      'Oşning taʼmini töldiradigan iştaha oçar tuzlamalar.',
      '/images/tuzlamalar.webp', 'generated_illustration', 12000, 'fixed', '12 000 söm', '1 porsiya', null, 5, 1, 0, null, 1, 1, 1, 0, 0, 13],
    ['22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111104', 'mavsumiy-salatlar', 'Mavsumiy salatlar', '[]',
      'Mavsumga qarab özgarib turadigan salatlar assortimentidan özingizga yoqqanini tanlang.',
      'Mavsumga qarab özgarib turadigan salatlar assortimenti.',
      '/images/mavsumiy-salatlar.webp', 'generated_illustration', 15000, 'fixed', '15 000 söm', '1 porsiya', null, 10, 1, 0, null, 1, 1, 1, 0, 0, 14],
    // Ichimliklar (9 drinks with exact prices & unique images)
    ['22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111106', 'kok-choy', 'Kök çoy (çoynak)', '[]',
      'Xuşböy kök çoy, issiq oş bilan dasturxon körki.',
      'Anʼanaviy çoynakda damlangan kök çoy.',
      '/images/kok-choy.webp', 'generated_illustration', 5000, 'fixed', '5 000 söm', '1 çoynak', null, 5, 1, 0, 'Çoy', 1, 1, 1, 0, 0, 15],
    ['22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111106', 'qora-choy', 'Qora çoy (çoynak)', '[]',
      'Anʼanaviy qora çoy, issiq çoynakda tortiladi.',
      'Xuşböy qora çoy, issiq çoynakda.',
      '/images/qora-choy.webp', 'generated_illustration', 5000, 'fixed', '5 000 söm', '1 çoynak', null, 5, 1, 0, 'Çoy', 1, 1, 1, 0, 0, 16],
    ['22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111106', 'limonli-choy', 'Limonli çoy', '[]',
      'Yangi limon bölaklari bilan xuşböy çoy.',
      'Limonli issiq çoy, çoynakda tortiladi.',
      '/images/limonli-choy.webp', 'generated_illustration', 10000, 'fixed', '10 000 söm', '1 çoynak', null, 5, 1, 0, 'Çoy', 1, 1, 1, 0, 0, 17],
    ['22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111106', 'gazsiz-suv', 'Gazsiz suv (0.5L / 1.5L)', '[]',
      'Toza içimlik suvi, 0.5L va 1.5L idişlarda.',
      'Toza gazsiz içimlik suvi.',
      '/images/gazsiz-suv.webp', 'generated_illustration', 5000, 'fixed', '5 000 söm', '0.5L / 1.5L', null, null, 1, 0, null, 1, 1, 1, 0, 0, 18],
    ['22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111106', 'gazli-mineral-suv', 'Gazli mineral suv (Çortoq / Hydrolife)', '[]',
      'Salqin gazli mineral suv, 0.5L va 1.5L hajmlarda.',
      'Çortoq yoki Hydrolife gazli mineral suvi.',
      '/images/gazli-suv.webp', 'generated_illustration', 7000, 'fixed', '7 000 söm', '0.5L / 1.5L', null, null, 1, 0, null, 1, 1, 1, 0, 0, 19],
    ['22222222-2222-4222-8222-222222222226', '11111111-1111-4111-8111-111111111106', 'gazli-ichimliklar', 'Coca-Cola / Fanta / Sprite (0.5L / 1.5L)', '[]',
      'Salqin gazli içimliklar assortimenti.',
      'Coca-Cola, Fanta yoki Sprite (0.5L / 1.5L).',
      '/images/gazli-ichimlik.webp', 'generated_illustration', 10000, 'fixed', '10 000 söm', '0.5L / 1.5L', null, null, 1, 0, null, 1, 1, 1, 0, 0, 20],
    ['22222222-2222-4222-8222-222222222227', '11111111-1111-4111-8111-111111111106', 'ayron', 'Ayron (stakan / grafin)', '[]',
      'Oşni hazm qilişga yordam beruvçi salqin tabiiy ayron.',
      'Stakan yoki grafinda tortiladigan salqin ayron.',
      '/images/ayron.webp', 'generated_illustration', 8000, 'fixed', '8 000 söm', 'Stakan / grafin', null, null, 1, 0, 'Tabiiy', 1, 1, 1, 0, 0, 21],
    ['22222222-2222-4222-8222-222222222228', '11111111-1111-4111-8111-111111111106', 'uy-kompoti', 'Uy kompoti (quruq meva / olça)', '[]',
      'Quruq mevalar va olçadan tayyorlangan uy kompoti.',
      'Quruq meva yoki olçadan tayyorlangan mazali uy kompoti.',
      '/images/kompot.webp', 'generated_illustration', 18000, 'fixed', '18 000 söm', '1 grafin', null, null, 1, 0, 'Tabiiy', 1, 1, 1, 0, 0, 22],
    ['22222222-2222-4222-8222-222222222229', '11111111-1111-4111-8111-111111111106', 'tabiiy-sharbat', 'Tabiiy şarbat (1L)', '[]',
      'Turli mevalardan tabiiy şarbat, 1 litrlik qadoqda.',
      '1 litrlik tabiiy meva şarbati.',
      '/images/sharbat.webp', 'generated_illustration', 16000, 'fixed', '16 000 söm', '1L', null, null, 1, 0, null, 1, 1, 1, 0, 0, 23],
    // Candidates
    ['22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111102', 'sariyogda-tayyorlangan-xoroz', 'Sariyoğda tayyorlangan xöroz', '[]',
      'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanişi kutilmoqda.',
      null, '/images/yurt-xorozi.webp', 'temporary_placeholder', null, 'on_request', 'Tasdiqlanmagan', 'Aniqlanmagan', null, null, 0, 0, 'Qoralama', 0, 0, 0, 1, 1, 15],
    ['22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111102', 'sulgun-yovvoyi-xoroz', 'Sulğun — yovvoyi xöroz', '[]',
      'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanişi kutilmoqda.',
      null, '/images/yurt-xorozi.webp', 'temporary_placeholder', null, 'on_request', 'Tasdiqlanmagan', 'Aniqlanmagan', null, null, 0, 0, 'Qoralama', 0, 0, 0, 1, 1, 16],
  ];

  for (const row of productsData) {
    insertProd.run(...row);
  }

  const insertVar = db.prepare(`
    INSERT OR IGNORE INTO product_variants (id, product_id, label_uz, unit_uz, price_uzs, price_display_uz, servings_count, online_order_enabled, is_available, is_default, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertVar.run('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '1 kg (Tasdiqlangan)', '1 kg', 420000, '420 000 söm', 8, 1, 1, 1, 1);
  insertVar.run('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222202', '0,5 kg', '0,5 kg', null, 'Narxini telefon orqali aniqlang', null, 0, 1, 0, 2);
  insertVar.run('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222202', '1 porsiya', '1 porsiya', null, 'Narxini telefon orqali aniqlang', 1, 0, 1, 0, 3);
  insertVar.run('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222205', 'Porsiya', '1 porsiya', null, 'Buyurtma asosida', 1, 0, 1, 1, 1);
  insertVar.run('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222205', 'Kilogramm', '1 kg', null, 'Buyurtma asosida', null, 0, 1, 0, 2);

  const insertZone = db.prepare(
    'INSERT OR IGNORE INTO delivery_zones (id, name_uz, estimated_minutes, fee_uzs, fee_note_uz, is_active, display_order) VALUES (?, ?, ?, ?, ?, 1, ?)'
  );
  insertZone.run('44444444-4444-4444-8444-444444444401', 'Urganç şahri', null, null, 'Yetkazib beriş narxi operator bilan kelişiladi.', 1);
  insertZone.run('44444444-4444-4444-8444-444444444402', 'Urganç tumani va atrof hududlar', null, null, 'Yetkazib beriş narxi va vaqti operator bilan kelişiladi.', 2);

  const insertGal = db.prepare(
    'INSERT OR IGNORE INTO gallery_assets (id, title_uz, caption_uz, media_type, media_url, source_type, aspect_ratio, is_published, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)'
  );
  insertGal.run('55555555-5555-4555-8555-555555555501', 'Haqiqiy Xorazm ziğir oşi', 'Xuşböy ziğir yoği va dona-dona guruç uyğunligi', 'image', '/images/zigir-osh.webp', 'generated_illustration', 'landscape', 1);
  insertGal.run('55555555-5555-4555-8555-555555555502', 'Qozon boşidagi mahorat', 'Har bir qozon alohida mehr bilan damlanadi', 'image', '/images/osh-ustasi-kazan.webp', 'generated_illustration', 'portrait', 2);
  insertGal.run('55555555-5555-4555-8555-555555555503', 'Devzira palov laganda', '8 kişilik oilaviy va döstlar davrasi uçun', 'image', '/images/devzira-palov.webp', 'generated_illustration', 'square', 3);
  insertGal.run('55555555-5555-4555-8555-555555555504', 'Katta qozonda marosim oşi', 'Töy va ziyofatlar uçun maxsus tayyorlaniş', 'image', '/images/toy-oshi-kazan.webp', 'generated_illustration', 'landscape', 4);
  insertGal.run('55555555-5555-4555-8555-555555555505', 'Çust oşi qozonda', 'Vodiydan Urganç dasturxoniga', 'image', '/images/chust-oshi.webp', 'generated_illustration', 'square', 5);
  insertGal.run('55555555-5555-4555-8555-555555555506', 'Mehmondöst dasturxon', 'Urganç Ziğir Oşi Markazi muhiti', 'image', '/images/dasturxon-joy.webp', 'generated_illustration', 'landscape', 6);

  const insertTest = db.prepare(
    'INSERT OR IGNORE INTO testimonials (id, author_label_uz, quote_uz, source_label_uz, is_approved, display_order) VALUES (?, ?, ?, ?, 1, ?)'
  );
  insertTest.run('66666666-6666-4666-8666-666666666601', 'Mijoz fikri', 'Palovga gap yöq, hammaning palovidan zör, haqiqiy ziğir oş şu yerda!', 'Mijoz fikri', 1);
  insertTest.run('66666666-6666-4666-8666-666666666602', 'Mijoz fikri', 'Dim zör palov, çiqonlarimiz bilan borib yeymiz hamişa, juda zör!', 'Mijoz fikri', 2);

  const insertFaq = db.prepare(
    'INSERT OR IGNORE INTO faq_items (id, question_uz, answer_uz, is_published, display_order) VALUES (?, ?, ?, 1, ?)'
  );
  const faqs = [
    ['77777777-7777-4777-8777-777777777701', 'Oş qança vaqtda tayyor böladi?', 'Buyurtma asosidagi oşlarimiz 40 daqiqada tayyorlanadi. Katta marosimlar va maxsus taomlar uçun tayyorlaniş vaqtini oldindan kelişib olamiz.', 1],
    ['77777777-7777-4777-8777-777777777702', 'Ziğir oşning bir porsiyasi qança?', 'Ziğir oşning bir porsiyasi 30 000 söm.', 2],
    ['77777777-7777-4777-8777-777777777703', 'Bir kilogramm oş neça kişiga yetadi?', 'Devzira palov, Çust oşi va Lazer palovning 1 kilogrammlik buyurtmasi 8 kişiga möljallangan.', 3],
    ['77777777-7777-4777-8777-777777777704', 'Yarim kilogramm oş buyurtma qiliş mumkinmi?', 'Devzira palovning yarim kilogrammlik va porsiyali variantlari mavjud. Narxini +998 (97) 513-01-48 raqami orqali aniqlaştiring.', 4],
    ['77777777-7777-4777-8777-777777777705', 'Yetkazib beriş xizmati bormi?', 'Ha, yetkazib beriş xizmati mavjud. Hududingiz, yetkazib beriş narxi va vaqtini +998 (77) 736-08-88 raqami orqali aniqlaştiring.', 5],
    ['77777777-7777-4777-8777-777777777706', 'Oşni olib ketiş mumkinmi?', 'Ha, buyurtmangizni oldindan kelişib, oş markazimizdan olib ketişingiz mumkin.', 6],
    ['77777777-7777-4777-8777-777777777707', 'Töy va marosimlarga oş tayyorlaysizmi?', 'Ha, katta qozonlarda marosimlar uçun oş tayyorlaymiz. Mehmonlar soni va narxni oldindan kelişib olamiz.', 7],
    ['77777777-7777-4777-8777-777777777708', 'Joy band qiliş mumkinmi?', 'Ha, joy band qiliş uçun +998 (97) 513-01-48 raqamiga qönğiroq qiling.', 8],
    ['77777777-7777-4777-8777-777777777709', 'Qayerda joylashgansiz?', 'Urganç, Şermatlar mahallasi, Mirişkorlar 5-berk köçasi, 13. Eski maşina bozori röparasida joylaşganmiz.', 9],
    ['77777777-7777-4777-8777-777777777710', 'Iş vaqtingiz qanday?', 'Har kuni soat 08:30 dan 22:30 gaça işlaymiz.', 10],
    ['77777777-7777-4777-8777-777777777711', 'Maxsus taomlar narxini qanday bilsam böladi?', 'Maxsus taomlar va kelişilgan narxdagi buyurtmalar uçun +998 (97) 513-01-48 raqami orqali boğlaning.', 11],
  ] as const;
  for (const f of faqs) {
    insertFaq.run(f[0], f[1], f[2], f[3]);
  }
}
