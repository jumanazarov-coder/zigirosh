-- ============================================================================
-- URGANCH ZIG'IR OŞI MARKAZI — IDEMPOTENT SEED DATA
-- ============================================================================

INSERT INTO admin_roles (id, name_uz, description_uz, permissions) VALUES
  ('owner', 'Ega (Boş admin)', 'Tizimning barça bölimlarini töliq boşqariş huquqi', '["*"]'::jsonb),
  ('operator', 'Operator', 'Buyurtmalar, marosim sörovlari va yetkazib berişni boşqariş', '["orders:*","ceremonies:*","delivery:read"]'::jsonb),
  ('content_manager', 'Kontent menejer', 'Taomlar, kategoriyalar, galereya, fikrlar va FAQ boşqaruvi', '["products:*","categories:*","gallery:*","media:*","testimonials:*","faq:*"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO business_settings (id, business_name, founder_name, founder_title, founder_bio,
  founder_image_url, slogan, secondary_slogans, description,
  address_full, landmark, alternative_landmark,
  primary_phone, delivery_phone, additional_phone_1, additional_phone_2, reservation_phone,
  yandex_maps_url, google_maps_url,
  instagram_main_url, instagram_main_handle, instagram_followers_display, instagram_posts_count,
  instagram_çef_url, instagram_çef_handle, yandex_rating_display,
  standard_prep_minutes, delivery_rules_uz,
  hero_image_url, signature_image_url, ceremony_image_url, reservation_image_url, final_cta_image_url) VALUES (1,
  'Urganç Ziğir Oşi Markazi',
  'Mansurbek Yusupov',
  'Urganç Ziğir Oşi Markazi asosçisi va boş oşpazi',
  'Xorazmda mehmonni oçiq yuz, samimiy söz va tökin dasturxon bilan kutib olişadi. Urganç Ziğir Oşi Markazida ham ana şu mehmondöstlik anʼanalarini davom ettiramiz. Biz uçun oş şunçaki taom emas. U oila, döstlar va yaqinlarni bir dasturxon atrofida jamlaydigan milliy qadriyatdir. Har bir buyurtmaga alohida eʼtibor, har bir dasturxonga Xorazm mehri.',
  '/images/chef-mansurbek.webp',
  'Xorazm mehri. Haqiqiy oş taʼmi.',
  '["Maxsus retsept. Özgaça taʼm.", "Qozondan dasturxoningizgaça.", "Har donasida Xorazm mehri.", "Bir lagan oş, bir dasturxon mehr."]'::jsonb,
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
) ON CONFLICT (id) DO NOTHING;

INSERT INTO business_hours (day_of_week, day_name_uz, open_time, close_time, is_closed) VALUES
  (0, 'Yakşanba', '08:30', '22:30', false),
  (1, 'Duşanba', '08:30', '22:30', false),
  (2, 'Seşanba', '08:30', '22:30', false),
  (3, 'Çorşanba', '08:30', '22:30', false),
  (4, 'Payşanba', '08:30', '22:30', false),
  (5, 'Juma', '08:30', '22:30', false),
  (6, 'Şanba', '08:30', '22:30', false)
ON CONFLICT (day_of_week) DO NOTHING;

-- Categories
INSERT INTO categories (id, slug, name_uz, description_uz, category_note_uz, display_order, is_active) VALUES
  ('11111111-1111-4111-8111-111111111101', 'milliy-oshlar', 'Milliy oşlar', 'Xorazm ziğir oşidan Vodiy Çust oşigaça anʼanaviy palovlar', NULL, 1, true),
  ('11111111-1111-4111-8111-111111111102', 'maxsus-taomlar', 'Maxsus taomlar', 'Dasturxoningizga özgaça lazzat qöşadigan xöroz taomlari', NULL, 2, true),
  ('11111111-1111-4111-8111-111111111103', 'marosim-oshlari', 'Marosim oşlari', 'Töy, ziyofat va katta tadbirlar uçun katta qozonlarda oş', NULL, 3, true),
  ('11111111-1111-4111-8111-111111111104', 'salatlar', 'Salatlar', 'Oşga hamroh böladigan yangi va iştaha oçar salatlar', 'Salatlar narxi taxminan 10 000 – 15 000 söm. Aniq narxni buyurtma vaqtida bilib oling.', 4, true),
  ('11111111-1111-4111-8111-111111111106', 'ichimliklar', 'Içimliklar', 'Çoylar, salqin suvlar va oşga mos tabiiy içimliklar', NULL, 5, true),
  ('11111111-1111-4111-8111-111111111105', 'qoshimchalar', 'Qöşimçalar', 'Qöşimça mahsulotlar', NULL, 6, true)
ON CONFLICT (slug) DO NOTHING;

-- 14 Confirmed Products + 2 Unpublişed Draft Candidates
INSERT INTO products (id, category_id, slug, name_uz, alternative_names, short_description_uz, full_description_uz,
  image_url, image_source_type, price_uzs, price_type, price_display_uz,
  measurement_unit_uz, servings_count, prep_time_minutes, is_available, is_featured,
  promo_badge_uz, online_order_enabled, phone_order_enabled, is_publişed, is_draft, is_candidate, display_order) VALUES
  -- 01 Zig'ir osh
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'zigir-osh', 'Ziğir oş', '[]'::jsonb,
   'Haqiqiy Xorazm ziğir yoğida tayyorlangan xuşböy oş. Dona-dona guruç, göşt va sabzining betakror uyğunligi.',
   'Xorazm ziğir yoğining xuşböy ifori, dona-dona guruç va iştaha oçar göşt bir laganda jam böladi. Har bir luqmada milliy oşimizning özgaça taʼmini his eting.',
   '/images/zigir-osh.webp', 'generated_illustration', 30000, 'fixed', '30 000 söm',
   '1 porsiya', 1, 40, true, true, 'Asosiy taomimiz', true, true, true, false, false, 1),

  -- 02 Devzira palov
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'devzira-palov', 'Devzira palov', '[]'::jsonb,
   'Devzira guruçining öziga xos taʼmi, şirali göşt va sabzining yoqimli uyğunligi. Töyimli palovni xuş köruvçilar uçun ajoyib tanlov.',
   'Devzira guruçining öziga xos taʼmi, şirali göşt va sabzining yoqimli uyğunligi. 1 kg (8 kişilik) variantini onlayn buyurtma qilişingiz, 0,5 kg va 1 porsiya variantlari narxini esa telefon orqali aniqlaştirişingiz mumkin.',
   '/images/devzira-palov.webp', 'generated_illustration', 420000, 'variant', '420 000 söm',
   '1 kg', 8, 40, true, true, '8 kişilik', true, true, true, false, false, 2),

  -- 03 Chust oshi
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101', 'chust-oshi', 'Çust oşi', '[]'::jsonb,
   'Vodiydan Urganç dasturxoniga. Çust oşining öziga xos taʼmi va xuşböy iforidan bahramand böling.',
   'Vodiydan Urganç dasturxoniga. 1 kilogrammlik buyurtma 8 kişiga möljallangan.',
   '/images/chust-oshi.webp', 'generated_illustration', 420000, 'fixed', '420 000 söm',
   '1 kg', 8, 40, true, true, 'Vodiy taʼmi', true, true, true, false, false, 3),

  -- 04 Lazer palov
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101', 'lazer-palov', 'Lazer palov', '[]'::jsonb,
   'Uzun va dona-dona guruç, göşt hamda sabzining nafis uyğunligi. Oilaviy dasturxon uçun mazali tanlov.',
   'Uzun va dona-dona lazer guruçidan tayyorlangan oilaviy palov. 1 kilogrammlik buyurtma 8 kişiga möljallangan.',
   '/images/lazer-palov.webp', 'generated_illustration', 330000, 'fixed', '330 000 söm',
   '1 kg', 8, 40, true, true, '8 kişilik', true, true, true, false, false, 4),

  -- 05 Suzma palov
  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101', 'suzma-palov', 'Suzma palov', '[]'::jsonb,
   'Öziga xos tayyorlaniş usuli va yoqimli taʼmi bilan ajralib turadigan milliy palov. Porsiyada ham, kilogramm hisobida ham buyurtma qilişingiz mumkin.',
   'Porsiyada ham, kilogramm hisobida ham buyurtma qilişingiz mumkin. Olib ketiş mumkin.',
   '/images/suzma-palov.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Porsiya / kg', NULL, 40, true, false, 'Olib ketiş mumkin', false, true, true, false, false, 5),

  -- 06 Achchiq osh
  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', 'achchiq-osh', 'Aççiq oş', '[]'::jsonb,
   'Aççiq taʼmni xuş köruvçilar uçun maxsus tayyorlanadigan iştaha oçar oş. Buyurtma tafsilotlarini telefon orqali kelişib oling.',
   'Aççiq taʼmni xuş köruvçilar uçun maxsus tayyorlanadigan iştaha oçar oş.',
   '/images/chust-oshi.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Buyurtma asosida', NULL, 40, true, false, 'Aççiq', false, true, true, false, false, 6),

  -- 07 Toshkent oshi
  ('22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111101', 'toshkent-oshi', 'Toşkent oşi', '[]'::jsonb,
   'Toşkent oşining öziga xos lazzatini Urgançda tatib köring. Yaqinlaringiz bilan baham körişga munosib dasturxon taomi.',
   'Toşkent oşining öziga xos lazzatini Urgançda tatib köring.',
   '/images/toshkent-oshi.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Buyurtma asosida', NULL, 40, true, false, NULL, false, true, true, false, false, 7),

  -- 08 To'y oşi
  ('22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111103', 'toy-oshi', 'Töy oşi', '[]'::jsonb,
   'Töy, ziyofat va marosimlaringiz uçun katta qozonlarda tayyorlanadigan milliy oş. Mehmonlar soni, taom miqdori va xizmat tafsilotlarini oldindan kelişib olamiz.',
   'Töy, ziyofat va marosimlaringiz uçun katta qozonlarda tayyorlanadigan milliy oş. Tayyorlaniş vaqti va narx mehmonlar soniga qarab alohida kelişiladi.',
   '/images/toy-oshi.webp', 'generated_illustration', NULL, 'negotiated', 'Kelişilgan narxda',
   'Katta qozon', NULL, NULL, true, false, 'Marosimlar uçun', false, true, true, false, false, 8),

  -- 09 Jizli / Ijjonli yurt xo'rozi
  ('22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111102', 'jizli-yurt-xorozi', 'Jizli / Ijjonli yurt xörozi', '["Jaydari xöroz"]'::jsonb,
   'Dumba bilan tayyorlanadigan yurt xörozi. Göştli taomlarni xuş köruvçilar uçun öziga xos va serlazzat tanlov.',
   'Dumba bilan tayyorlanadigan yurt xörozi (Jaydari xöroz). 1 kg narxi 150 000 söm. Buyurtma vazni va mavjudligini telefon orqali aniqlaştiring.',
   '/images/jizli-xoroz.webp', 'generated_illustration', 150000, 'fixed', '150 000 söm',
   '1 kg', NULL, NULL, true, false, 'Maxsus taom', false, true, true, false, false, 9),

  -- 10 Shappik xo'roz
  ('22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111102', 'shappik-xoroz', 'Şappik xöroz', '[]'::jsonb,
   'Ziğir palov bilan birga buyurtma qiliş mumkin bölgan maxsus xöroz taomi. Dasturxoningizga özgaça lazzat qöşing.',
   'Ziğir palov bilan birga buyurtma qiliş mumkin bölgan maxsus xöroz taomi.',
   '/images/shappik-xoroz.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Buyurtma asosida', NULL, NULL, true, false, NULL, false, true, true, false, false, 10),

  -- 11 Açiq-çuçuk
  ('22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111104', 'achichuk', 'Açiq-çuçuk', '["Şakarob"]'::jsonb,
   'Oşga hamroh böladigan yengil va iştaha oçar anʼanaviy salat.',
   'Oşga hamroh böladigan yengil va iştaha oçar anʼanaviy salat (Şakarob). Salatlar narxi taxminan 10 000 – 15 000 söm.',
   '/images/achichuk.webp', 'generated_illustration', NULL, 'estimated_range', 'Narxini aniqlang',
   '1 porsiya', NULL, 10, true, false, NULL, false, true, true, false, false, 11),

  -- 12 Suzma
  ('22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111104', 'suzma', 'Suzma', '[]'::jsonb,
   'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma.',
   'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma. Salatlar narxi taxminan 10 000 – 15 000 söm.',
   '/images/suzma.webp', 'generated_illustration', NULL, 'estimated_range', 'Narxini aniqlang',
   '1 porsiya', NULL, 5, true, false, NULL, false, true, true, false, false, 12),

  -- 13 Tuzlamalar
  ('22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111104', 'tuzlamalar', 'Tuzlamalar', '[]'::jsonb,
   'Oşning taʼmini töldiradigan iştaha oçar tuzlamalar.',
   'Oşning taʼmini töldiradigan iştaha oçar tuzlamalar. 1 porsiya narxi 12 000 söm.',
   '/images/tuzlamalar.webp', 'generated_illustration', 12000, 'fixed', '12 000 söm',
   '1 porsiya', NULL, 5, true, false, NULL, true, true, true, false, false, 13),

  -- 14 Mavsumiy salatlar
  ('22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111104', 'mavsumiy-salatlar', 'Mavsumiy salatlar', '[]'::jsonb,
   'Mavsumga qarab özgarib turadigan salatlar assortimentidan özingizga yoqqanini tanlang.',
   'Mavsumga qarab özgarib turadigan salatlar assortimenti. 1 porsiya narxi 15 000 söm.',
   '/images/mavsumiy-salatlar.webp', 'generated_illustration', 15000, 'fixed', '15 000 söm',
   '1 porsiya', NULL, 10, true, false, NULL, true, true, true, false, false, 14),

  -- 15 Ko'k choy
  ('22222222-2222-4222-8222-222222222217', '11111111-1111-4111-8111-111111111106', 'kok-choy', 'Kök çoy (çoynak)', '[]'::jsonb,
   'Xuşböy kök çoy, issiq oş bilan dasturxon körki.',
   'Özbek milliy çoynagida damlangan xuşböy kök çoy.',
   '/images/kok-choy.webp', 'generated_illustration', 5000, 'fixed', '5 000 söm',
   '1 çoynak', NULL, 5, true, false, 'Çoy', true, true, true, false, false, 15),

  -- 16 Qora choy
  ('22222222-2222-4222-8222-222222222218', '11111111-1111-4111-8111-111111111106', 'qora-choy', 'Qora çoy (çoynak)', '[]'::jsonb,
   'Anʼanaviy qora çoy, issiq çoynakda tortiladi.',
   'Töyimli oşdan söng içiladigan anʼanaviy qora çoy.',
   '/images/qora-choy.webp', 'generated_illustration', 5000, 'fixed', '5 000 söm',
   '1 çoynak', NULL, 5, true, false, 'Çoy', true, true, true, false, false, 16),

  -- 17 Limonli choy
  ('22222222-2222-4222-8222-222222222219', '11111111-1111-4111-8111-111111111106', 'limonli-choy', 'Limonli çoy (çoynak)', '[]'::jsonb,
   'Yangi limon bölaklari bilan xuşböy çoy.',
   'Yangi kesilgan limon bilan damlangan issiq çoy.',
   '/images/limonli-choy.webp', 'generated_illustration', 10000, 'fixed', '10 000 söm',
   '1 çoynak', NULL, 5, true, false, 'Çoy', true, true, true, false, false, 17),

  -- 18 Gazsiz suv
  ('22222222-2222-4222-8222-222222222220', '11111111-1111-4111-8111-111111111106', 'gazsiz-suv', 'Gazsiz suv (0.5L / 1.5L)', '[]'::jsonb,
   'Toza içimlik suvi, 0.5L va 1.5L idişlarda.',
   'Salqin va toza gazsiz içimlik suvi.',
   '/images/gazsiz-suv.webp', 'generated_illustration', 5000, 'fixed', '5 000 söm',
   '0.5L / 1.5L', NULL, 5, true, false, NULL, true, true, true, false, false, 18),

  -- 19 Gazli mineral suv
  ('22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111106', 'gazli-mineral-suv', 'Gazli mineral suv (Çortoq / Hydrolife)', '[]'::jsonb,
   'Salqin gazli mineral suv, 0.5L va 1.5L hajmlarda.',
   'Çortoq va Hydrolife gazli mineral suvlari.',
   '/images/gazli-suv.webp', 'generated_illustration', 7000, 'fixed', '7 000 söm',
   '0.5L / 1.5L', NULL, 5, true, false, NULL, true, true, true, false, false, 19),

  -- 20 Coca-Cola / Fanta / Sprite
  ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111106', 'gazli-ichimliklar', 'Coca-Cola / Fanta / Sprite (0.5L / 1.5L)', '[]'::jsonb,
   'Salqin gazli içimliklar assortimenti.',
   'Muzdek Coca-Cola, Fanta va Sprite içimliklari.',
   '/images/gazli-ichimlik.webp', 'generated_illustration', 10000, 'fixed', '10 000 söm',
   '0.5L / 1.5L', NULL, 5, true, false, NULL, true, true, true, false, false, 20),

  -- 21 Ayron
  ('22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111106', 'ayron', 'Ayron (stakan / grafin)', '[]'::jsonb,
   'Oşni hazm qilişga yordam beruvçi salqin tabiiy ayron.',
   'Sovuq köpikli tabiiy ayron.',
   '/images/ayron.webp', 'generated_illustration', 8000, 'fixed', '8 000 söm',
   'Stakan / grafin', NULL, 5, true, false, 'Tabiiy', true, true, true, false, false, 21),

  -- 22 Uy kompoti
  ('22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111106', 'uy-kompoti', 'Uy kompoti (quruq meva / olça)', '[]'::jsonb,
   'Quruq mevalar va olçadan tayyorlangan uy kompoti.',
   'Tabiiy quruq meva va olçadan qaynatilgan şirin uy kompoti.',
   '/images/kompot.webp', 'generated_illustration', 18000, 'fixed', '18 000 söm',
   '1 grafin', NULL, 5, true, false, 'Tabiiy', true, true, true, false, false, 22),

  -- 23 Tabiiy sharbat
  ('22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111106', 'tabiiy-sharbat', 'Tabiiy şarbat (1L)', '[]'::jsonb,
   'Turli mevalardan tabiiy şarbat, 1 litrlik qadoqda.',
   'Apelsin, olça va olma mevalaridan 1 litrlik tabiiy şarbat.',
   '/images/sharbat.webp', 'generated_illustration', 16000, 'fixed', '16 000 söm',
   '1L', NULL, 5, true, false, NULL, true, true, true, false, false, 23),

  -- CANDIDATE A (Unpublished Draft)
  ('22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111102', 'sariyogda-tayyorlangan-xoroz', 'Sariyoğda tayyorlangan xöroz', '[]'::jsonb,
   'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanişi kutilmoqda.',
   NULL,
   '/images/yurt-xorozi.webp', 'temporary_placeholder', NULL, 'on_request', 'Tasdiqlanmagan',
   'Aniqlanmagan', NULL, NULL, false, false, 'Qoralama', false, false, false, true, true, 15),

  -- CANDIDATE B (Unpublished Draft)
  ('22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8222-222222222202', 'sulgun-yovvoyi-xoroz', 'Sulğun — yovvoyi xöroz', '[]'::jsonb,
   'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanişi kutilmoqda.',
   NULL,
   '/images/yurt-xorozi.webp', 'temporary_placeholder', NULL, 'on_request', 'Tasdiqlanmagan',
   'Aniqlanmagan', NULL, NULL, false, false, 'Qoralama', false, false, false, true, true, 16)
ON CONFLICT (slug) DO NOTHING;

-- Product Variants for Devzira palov (only 1 kg has confirmed price)
INSERT INTO product_variants (id, product_id, label_uz, unit_uz, price_uzs, price_display_uz, servings_count, online_order_enabled, is_available, is_default, display_order) VALUES
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '1 kg (Tasdiqlangan)', '1 kg', 420000, '420 000 söm', 8, true, true, true, 1),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222202', '0,5 kg', '0,5 kg', NULL, 'Narxini telefon orqali aniqlang', NULL, false, true, false, 2),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222202', '1 porsiya', '1 porsiya', NULL, 'Narxini telefon orqali aniqlang', 1, false, true, false, 3),
  -- Suzma palov variants (no confirmed prices)
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222205', 'Porsiya', '1 porsiya', NULL, 'Buyurtma asosida', 1, false, true, true, 1),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222205', 'Kilogramm', '1 kg', NULL, 'Buyurtma asosida', NULL, false, true, false, 2)
ON CONFLICT (id) DO NOTHING;

-- Delivery Zones
INSERT INTO delivery_zones (id, name_uz, estimated_minutes, fee_uzs, fee_note_uz, is_active, display_order) VALUES
  ('44444444-4444-4444-8444-444444444401', 'Urganç şahri', NULL, NULL, 'Yetkazib beriş narxi operator bilan kelişiladi.', true, 1),
  ('44444444-4444-4444-8444-444444444402', 'Urganç tumani va atrof hududlar', NULL, NULL, 'Yetkazib beriş narxi va vaqti operator bilan kelişiladi.', true, 2)
ON CONFLICT (id) DO NOTHING;

-- Gallery Assets
INSERT INTO gallery_assets (id, title_uz, caption_uz, media_type, media_url, source_type, aspect_ratio, is_published, display_order) VALUES
  ('55555555-5555-4555-8555-555555555501', 'Haqiqiy Xorazm ziğir oşi', 'Xuşböy ziğir yoği va dona-dona guruç uyğunligi', 'image', '/images/zigir-osh.webp', 'generated_illustration', 'landscape', true, 1),
  ('55555555-5555-4555-8555-555555555502', 'Qozon boşidagi mahorat', 'Har bir qozon alohida mehr bilan damlanadi', 'image', '/images/osh-ustasi-kazan.webp', 'generated_illustration', 'portrait', true, 2),
  ('55555555-5555-4555-8555-555555555503', 'Devzira palov laganda', '8 kişilik oilaviy va döstlar davrasi uçun', 'image', '/images/devzira-palov.webp', 'generated_illustration', 'square', true, 3),
  ('55555555-5555-4555-8555-555555555504', 'Katta qozonda marosim oşi', 'Töy va ziyofatlar uçun maxsus tayyorlaniş', 'image', '/images/toy-oshi-kazan.webp', 'generated_illustration', 'landscape', true, 4),
  ('55555555-5555-4555-8555-555555555505', 'Çust oşi qozonda', 'Vodiydan Urganç dasturxoniga', 'image', '/images/chust-oshi.webp', 'generated_illustration', 'square', true, 5),
  ('55555555-5555-4555-8555-555555555506', 'Mehmondöst dasturxon', 'Urganç Ziğir Oşi Markazi muhiti', 'image', '/images/dasturxon-joy.webp', 'generated_illustration', 'landscape', true, 6)
ON CONFLICT (id) DO NOTHING;

-- Testimonials (Exact supplied dialect preserved)
INSERT INTO testimonials (id, author_label_uz, quote_uz, source_label_uz, is_approved, display_order) VALUES
  ('66666666-6666-4666-8666-666666666601', 'Mijoz fikri', 'Palovga gap yöq, hammaning palovidan zör, haqiqiy ziğir oş şu yerda!', 'Mijoz fikri', true, 1),
  ('66666666-6666-4666-8666-666666666602', 'Mijoz fikri', 'Dim zör palov, çiqonlarimiz bilan borib yeymiz hamişa, juda zör!', 'Mijoz fikri', true, 2)
ON CONFLICT (id) DO NOTHING;

-- FAQ Items (11 items)
INSERT INTO faq_items (id, question_uz, answer_uz, is_published, display_order) VALUES
  ('77777777-7777-4777-8777-777777777701', 'Oş qança vaqtda tayyor böladi?', 'Buyurtma asosidagi oşlarimiz 40 daqiqada tayyorlanadi. Katta marosimlar va maxsus taomlar uçun tayyorlaniş vaqtini oldindan kelişib olamiz.', true, 1),
  ('77777777-7777-4777-8777-777777777702', 'Ziğir oşning bir porsiyasi qança?', 'Ziğir oşning bir porsiyasi 30 000 söm.', true, 2),
  ('77777777-7777-4777-8777-777777777703', 'Bir kilogramm oş neça kişiga yetadi?', 'Devzira palov, Çust oşi va Lazer palovning 1 kilogrammlik buyurtmasi 8 kişiga möljallangan.', true, 3),
  ('77777777-7777-4777-8777-777777777704', 'Yarim kilogramm oş buyurtma qiliş mumkinmi?', 'Devzira palovning yarim kilogrammlik va porsiyali variantlari mavjud. Narxini +998 (97) 513-01-48 raqami orqali aniqlaştiring.', true, 4),
  ('77777777-7777-4777-8777-777777777705', 'Yetkazib beriş xizmati bormi?', 'Ha, yetkazib beriş xizmati mavjud. Hududingiz, yetkazib beriş narxi va vaqtini +998 (77) 736-08-88 raqami orqali aniqlaştiring.', true, 5),
  ('77777777-7777-4777-8777-777777777706', 'Oşni olib ketiş mumkinmi?', 'Ha, buyurtmangizni oldindan kelişib, oş markazimizdan olib ketişingiz mumkin.', true, 6),
  ('77777777-7777-4777-8777-777777777707', 'Töy va marosimlarga oş tayyorlaysizmi?', 'Ha, katta qozonlarda marosimlar uçun oş tayyorlaymiz. Mehmonlar soni va narxni oldindan kelişib olamiz.', true, 7),
  ('77777777-7777-4777-8777-777777777708', 'Joy band qiliş mumkinmi?', 'Ha, joy band qiliş uçun +998 (97) 513-01-48 raqamiga qönğiroq qiling.', true, 8),
  ('77777777-7777-4777-8777-777777777709', 'Qayerda joylaşgansiz?', 'Urganç, Şermatlar mahallasi, Mirişkorlar 5-berk köçasi, 13. Eski maşina bozori röparasida joylaşganmiz.', true, 9),
  ('77777777-7777-4777-8777-777777777710', 'Iş vaqtingiz qanday?', 'Har kuni soat 08:30 dan 22:30 gaça işlaymiz.', true, 10),
  ('77777777-7777-4777-8777-777777777711', 'Maxsus taomlar narxini qanday bilsam böladi?', 'Maxsus taomlar va kelişilgan narxdagi buyurtmalar uçun +998 (97) 513-01-48 raqami orqali boğlaning.', true, 11)
ON CONFLICT (id) DO NOTHING;
