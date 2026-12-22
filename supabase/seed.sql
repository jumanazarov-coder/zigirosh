-- ============================================================================
-- URGANCH ZIG'IR OSHI MARKAZI — IDEMPOTENT SEED DATA
-- ============================================================================

INSERT INTO admin_roles (id, name_uz, description_uz, permissions) VALUES
  ('owner', 'Ega (Bosh admin)', 'Tizimning barcha bo‘limlarini to‘liq boshqarish huquqi', '["*"]'::jsonb),
  ('operator', 'Operator', 'Buyurtmalar, marosim so‘rovlari va yetkazib berishni boshqarish', '["orders:*","ceremonies:*","delivery:read"]'::jsonb),
  ('content_manager', 'Kontent menejer', 'Taomlar, kategoriyalar, galereya, fikrlar va FAQ boshqaruvi', '["products:*","categories:*","gallery:*","media:*","testimonials:*","faq:*"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO business_settings (id, business_name, founder_name, founder_title, founder_bio,
  founder_image_url, slogan, secondary_slogans, description,
  address_full, landmark, alternative_landmark,
  primary_phone, delivery_phone, additional_phone_1, additional_phone_2, reservation_phone,
  yandex_maps_url, google_maps_url,
  instagram_main_url, instagram_main_handle, instagram_followers_display, instagram_posts_count,
  instagram_chef_url, instagram_chef_handle, yandex_rating_display,
  standard_prep_minutes, delivery_rules_uz,
  hero_image_url, signature_image_url, ceremony_image_url, reservation_image_url, final_cta_image_url) VALUES (1,
  'Urganch Zig‘ir Oshi Markazi',
  'Mansurbek Yusupov',
  'Urganch Zig‘ir Oshi Markazi asoschisi va bosh oshpazi',
  'Xorazmda mehmonni ochiq yuz, samimiy so‘z va to‘kin dasturxon bilan kutib olishadi. Urganch Zig‘ir Oshi Markazida ham ana shu mehmondo‘stlik anʼanalarini davom ettiramiz. Biz uchun osh shunchaki taom emas. U oila, do‘stlar va yaqinlarni bir dasturxon atrofida jamlaydigan milliy qadriyatdir. Har bir buyurtmaga alohida eʼtibor, har bir dasturxonga Xorazm mehri.',
  '/images/chef-mansurbek.webp',
  'Xorazm mehri. Haqiqiy osh taʼmi.',
  '["Maxsus retsept. O‘zgacha taʼm.", "Qozondan dasturxoningizgacha.", "Har donasida Xorazm mehri.", "Bir lagan osh, bir dasturxon mehr."]'::jsonb,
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
  '/images/zigir-osh.webp',
  '/images/zigir-osh.webp',
  '/images/toy-oshi-kazan.webp',
  '/images/dasturxon-joy.webp',
  '/images/chust-oshi.webp'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO business_hours (day_of_week, day_name_uz, open_time, close_time, is_closed) VALUES
  (0, 'Yakshanba', '08:30', '22:30', false),
  (1, 'Dushanba', '08:30', '22:30', false),
  (2, 'Seshanba', '08:30', '22:30', false),
  (3, 'Chorshanba', '08:30', '22:30', false),
  (4, 'Payshanba', '08:30', '22:30', false),
  (5, 'Juma', '08:30', '22:30', false),
  (6, 'Shanba', '08:30', '22:30', false)
ON CONFLICT (day_of_week) DO NOTHING;

-- Categories
INSERT INTO categories (id, slug, name_uz, description_uz, category_note_uz, display_order, is_active) VALUES
  ('11111111-1111-4111-8111-111111111101', 'milliy-oshlar', 'Milliy oshlar', 'Xorazm zig‘ir oshidan Vodiy Chust oshigacha anʼanaviy palovlar', NULL, 1, true),
  ('11111111-1111-4111-8111-111111111102', 'maxsus-taomlar', 'Maxsus taomlar', 'Dasturxoningizga o‘zgacha lazzat qo‘shadigan xo‘roz taomlari', NULL, 2, true),
  ('11111111-1111-4111-8111-111111111103', 'marosim-oshlari', 'Marosim oshlari', 'To‘y, ziyofat va katta tadbirlar uchun katta qozonlarda osh', NULL, 3, true),
  ('11111111-1111-4111-8111-111111111104', 'salatlar', 'Salatlar', 'Oshga hamroh bo‘ladigan yangi va ishtaha ochar salatlar', 'Salatlar narxi taxminan 10 000 – 15 000 so‘m. Aniq narxni buyurtma vaqtida bilib oling.', 4, true),
  ('11111111-1111-4111-8111-111111111106', 'ichimliklar', 'Ichimliklar', 'Choylar, salqin suvlar va oshga mos tabiiy ichimliklar', NULL, 5, true),
  ('11111111-1111-4111-8111-111111111105', 'qoshimchalar', 'Qo‘shimchalar', 'Qo‘shimcha mahsulotlar', NULL, 6, true)
ON CONFLICT (slug) DO NOTHING;

-- 14 Confirmed Products + 9 Drinks + 2 Unpublished Draft Candidates
INSERT INTO products (id, category_id, slug, name_uz, alternative_names, short_description_uz, full_description_uz,
  image_url, image_source_type, price_uzs, price_type, price_display_uz,
  measurement_unit_uz, servings_count, prep_time_minutes, is_available, is_featured,
  promo_badge_uz, online_order_enabled, phone_order_enabled, is_published, is_draft, is_candidate, display_order) VALUES
  -- 01 Zig'ir osh
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'zigir-osh', 'Zig‘ir osh', '[]'::jsonb,
   'Haqiqiy Xorazm zig‘ir yog‘ida tayyorlangan xushbo‘y osh. Dona-dona guruch, go‘sht va sabzining betakror uyg‘unligi.',
   'Xorazm zig‘ir yog‘ining xushbo‘y ifori, dona-dona guruch va ishtaha ochar go‘sht bir laganda jam bo‘ladi. Har bir luqmada milliy oshimizning o‘zgacha taʼmini his eting.',
   '/images/zigir-osh.webp', 'generated_illustration', 30000, 'fixed', '30 000 so‘m',
   '1 porsiya', 1, 40, true, true, 'Asosiy taomimiz', true, true, true, false, false, 1),

  -- 02 Devzira palov
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'devzira-palov', 'Devzira palov', '[]'::jsonb,
   'Devzira guruchining o‘ziga xos taʼmi, shirali go‘sht va sabzining yoqimli uyg‘unligi. To‘yimli palovni xush ko‘ruvchilar uchun ajoyib tanlov.',
   'Devzira guruchining o‘ziga xos taʼmi, shirali go‘sht va sabzining yoqimli uyg‘unligi. 1 kg (8 kishilik) variantini onlayn buyurtma qilishingiz, 0,5 kg va 1 porsiya variantlari narxini esa telefon orqali aniqlashtirishingiz mumkin.',
   '/images/devzira-palov.webp', 'generated_illustration', 420000, 'variant', '420 000 so‘m',
   '1 kg', 8, 40, true, true, '8 kishilik', true, true, true, false, false, 2),

  -- 03 Chust oshi
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101', 'chust-oshi', 'Chust oshi', '[]'::jsonb,
   'Vodiydan Urganch dasturxoniga. Chust oshining o‘ziga xos taʼmi va xushbo‘y iforidan bahramand bo‘ling.',
   'Vodiydan Urganch dasturxoniga. 1 kilogrammlik buyurtma 8 kishiga mo‘ljallangan.',
   '/images/chust-oshi.webp', 'generated_illustration', 420000, 'fixed', '420 000 so‘m',
   '1 kg', 8, 40, true, true, 'Vodiy taʼmi', true, true, true, false, false, 3),

  -- 04 Lazer palov
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101', 'lazer-palov', 'Lazer palov', '[]'::jsonb,
   'Uzun va dona-dona guruch, go‘sht hamda sabzining nafis uyg‘unligi. Oilaviy dasturxon uchun mazali tanlov.',
   'Uzun va dona-dona lazer guruchidan tayyorlangan oilaviy palov. 1 kilogrammlik buyurtma 8 kishiga mo‘ljallangan.',
   '/images/lazer-palov.webp', 'generated_illustration', 330000, 'fixed', '330 000 so‘m',
   '1 kg', 8, 40, true, true, '8 kishilik', true, true, true, false, false, 4),

  -- 05 Suzma palov
  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101', 'suzma-palov', 'Suzma palov', '[]'::jsonb,
   'O‘ziga xos tayyorlanish usuli va yoqimli taʼmi bilan ajralib turadigan milliy palov. Porsiyada ham, kilogramm hisobida ham buyurtma qilishingiz mumkin.',
   'Porsiyada ham, kilogramm hisobida ham buyurtma qilishingiz mumkin. Olib ketish mumkin.',
   '/images/suzma-palov.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Porsiya / kg', NULL, 40, true, false, 'Olib ketish mumkin', false, true, true, false, false, 5),

  -- 06 Achchiq osh
  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', 'achchiq-osh', 'Achchiq osh', '[]'::jsonb,
   'Achchiq taʼmni xush ko‘ruvchilar uchun maxsus tayyorlanadigan ishtaha ochar osh. Buyurtma tafsilotlarini telefon orqali kelishib oling.',
   'Achchiq taʼmni xush ko‘ruvchilar uchun maxsus tayyorlanadigan ishtaha ochar osh.',
   '/images/chust-oshi.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Buyurtma asosida', NULL, 40, true, false, 'Achchiq', false, true, true, false, false, 6),

  -- 07 Toshkent oshi
  ('22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111101', 'toshkent-oshi', 'Toshkent oshi', '[]'::jsonb,
   'Toshkent oshining o‘ziga xos lazzatini Urganchda tatib ko‘ring. Yaqinlaringiz bilan baham ko‘rishga munosib dasturxon taomi.',
   'Toshkent oshining o‘ziga xos lazzatini Urganchda tatib ko‘ring.',
   '/images/toshkent-oshi.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Buyurtma asosida', NULL, 40, true, false, NULL, false, true, true, false, false, 7),

  -- 08 To'y oshi
  ('22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111103', 'toy-oshi', 'To‘y oshi', '[]'::jsonb,
   'To‘y, ziyofat va marosimlaringiz uchun katta qozonlarda tayyorlanadigan milliy osh. Mehmonlar soni, taom miqdori va xizmat tafsilotlarini oldindan kelishib olamiz.',
   'To‘y, ziyofat va marosimlaringiz uchun katta qozonlarda tayyorlanadigan milliy osh. Tayyorlanish vaqti va narx mehmonlar soniga qarab alohida kelishiladi.',
   '/images/toy-oshi.webp', 'generated_illustration', NULL, 'negotiated', 'Kelishilgan narxda',
   'Katta qozon', NULL, NULL, true, false, 'Marosimlar uchun', false, true, true, false, false, 8),

  -- 09 Jizli / Ijjonli yurt xo'rozi
  ('22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111102', 'jizli-yurt-xorozi', 'Jizli / Ijjonli yurt xo‘rozi', '["Jaydari xo‘roz"]'::jsonb,
   'Dumba bilan tayyorlanadigan yurt xo‘rozi. Go‘shtli taomlarni xush ko‘ruvchilar uchun o‘ziga xos va serlazzat tanlov.',
   'Dumba bilan tayyorlanadigan yurt xo‘rozi (Jaydari xo‘roz). 1 kg narxi 150 000 so‘m. Buyurtma vazni va mavjudligini telefon orqali aniqlashtiring.',
   '/images/jizli-xoroz.webp', 'generated_illustration', 150000, 'fixed', '150 000 so‘m',
   '1 kg', NULL, NULL, true, false, 'Maxsus taom', false, true, true, false, false, 9),

  -- 10 Shappik xo'roz
  ('22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111102', 'shappik-xoroz', 'Shappik xo‘roz', '[]'::jsonb,
   'Zig‘ir palov bilan birga buyurtma qilish mumkin bo‘lgan maxsus xo‘roz taomi. Dasturxoningizga o‘zgacha lazzat qo‘shing.',
   'Zig‘ir palov bilan birga buyurtma qilish mumkin bo‘lgan maxsus xo‘roz taomi.',
   '/images/shappik-xoroz.webp', 'generated_illustration', NULL, 'on_request', 'Buyurtma asosida',
   'Buyurtma asosida', NULL, NULL, true, false, NULL, false, true, true, false, false, 10),

  -- 11 Achiq-chuchuk
  ('22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111104', 'achichuk', 'Achiq-chuchuk', '["Shakarob"]'::jsonb,
   'Oshga hamroh bo‘ladigan yengil va ishtaha ochar anʼanaviy salat.',
   'Oshga hamroh bo‘ladigan yengil va ishtaha ochar anʼanaviy salat (Shakarob). Salatlar narxi taxminan 10 000 – 15 000 so‘m.',
   '/images/achichuk.webp', 'generated_illustration', NULL, 'estimated_range', 'Narxini aniqlang',
   '1 porsiya', NULL, 10, true, false, NULL, false, true, true, false, false, 11),

  -- 12 Suzma
  ('22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111104', 'suzma', 'Suzma', '[]'::jsonb,
   'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma.',
   'Milliy taomlarimiz bilan birga tortiladigan yoqimli va mayin suzma. Salatlar narxi taxminan 10 000 – 15 000 so‘m.',
   '/images/suzma.webp', 'generated_illustration', NULL, 'estimated_range', 'Narxini aniqlang',
   '1 porsiya', NULL, 5, true, false, NULL, false, true, true, false, false, 12),

  -- 13 Tuzlamalar
  ('22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111104', 'tuzlamalar', 'Tuzlamalar', '[]'::jsonb,
   'Oshning taʼmini to‘ldiradigan ishtaha ochar tuzlamalar.',
   'Oshning taʼmini to‘ldiradigan ishtaha ochar tuzlamalar. 1 porsiya narxi 12 000 so‘m.',
   '/images/tuzlamalar.webp', 'generated_illustration', 12000, 'fixed', '12 000 so‘m',
   '1 porsiya', NULL, 5, true, false, NULL, true, true, true, false, false, 13),

  -- 14 Mavsumiy salatlar
  ('22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111104', 'mavsumiy-salatlar', 'Mavsumiy salatlar', '[]'::jsonb,
   'Mavsumga qarab o‘zgarib turadigan salatlar assortimentidan o‘zingizga yoqqanini tanlang.',
   'Mavsumga qarab o‘zgarib turadigan salatlar assortimenti. 1 porsiya narxi 15 000 so‘m.',
   '/images/mavsumiy-salatlar.webp', 'generated_illustration', 15000, 'fixed', '15 000 so‘m',
   '1 porsiya', NULL, 10, true, false, NULL, true, true, true, false, false, 14),

  -- 15 Ko'k choy
  ('22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111106', 'kok-choy', 'Ko‘k choy (choynak)', '[]'::jsonb,
   'Xushbo‘y ko‘k choy, issiq osh bilan dasturxon ko‘rki.',
   'O‘zbek milliy choynagida damlangan xushbo‘y ko‘k choy.',
   '/images/kok-choy.webp', 'generated_illustration', 5000, 'fixed', '5 000 so‘m',
   '1 choynak', NULL, 5, true, false, 'Choy', true, true, true, false, false, 15),

  -- 16 Qora choy
  ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111106', 'qora-choy', 'Qora choy (choynak)', '[]'::jsonb,
   'Anʼanaviy qora choy, issiq choynakda tortiladi.',
   'To‘yimli oshdan so‘ng ichiladigan anʼanaviy qora choy.',
   '/images/qora-choy.webp', 'generated_illustration', 5000, 'fixed', '5 000 so‘m',
   '1 choynak', NULL, 5, true, false, 'Choy', true, true, true, false, false, 16),

  -- 17 Limonli choy
  ('22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111106', 'limonli-choy', 'Limonli choy (choynak)', '[]'::jsonb,
   'Yangi limon bo‘laklari bilan xushbo‘y choy.',
   'Yangi kesilgan limon bilan damlangan issiq choy.',
   '/images/limonli-choy.webp', 'generated_illustration', 10000, 'fixed', '10 000 so‘m',
   '1 choynak', NULL, 5, true, false, 'Choy', true, true, true, false, false, 17),

  -- 18 Gazsiz suv
  ('22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111106', 'gazsiz-suv', 'Gazsiz suv (0.5L / 1.5L)', '[]'::jsonb,
   'Toza ichimlik suvi, 0.5L va 1.5L idishlarda.',
   'Salqin va toza gazsiz ichimlik suvi.',
   '/images/gazsiz-suv.webp', 'generated_illustration', 5000, 'fixed', '5 000 so‘m',
   '0.5L / 1.5L', NULL, 5, true, false, NULL, true, true, true, false, false, 18),

  -- 19 Gazli mineral suv
  ('22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111106', 'gazli-mineral-suv', 'Gazli mineral suv (Chortoq / Hydrolife)', '[]'::jsonb,
   'Salqin gazli mineral suv, 0.5L va 1.5L hajmlarda.',
   'Chortoq va Hydrolife gazli mineral suvlari.',
   '/images/gazli-suv.webp', 'generated_illustration', 7000, 'fixed', '7 000 so‘m',
   '0.5L / 1.5L', NULL, 5, true, false, NULL, true, true, true, false, false, 19),

  -- 20 Coca-Cola / Fanta / Sprite
  ('22222222-2222-4222-8222-222222222226', '11111111-1111-4111-8111-111111111106', 'gazli-ichimliklar', 'Coca-Cola / Fanta / Sprite (0.5L / 1.5L)', '[]'::jsonb,
   'Salqin gazli ichimliklar assortimenti.',
   'Muzdek Coca-Cola, Fanta va Sprite ichimliklari.',
   '/images/gazli-ichimlik.webp', 'generated_illustration', 10000, 'fixed', '10 000 so‘m',
   '0.5L / 1.5L', NULL, 5, true, false, NULL, true, true, true, false, false, 20),

  -- 21 Ayron
  ('22222222-2222-4222-8222-222222222227', '11111111-1111-4111-8111-111111111106', 'ayron', 'Ayron (stakan / grafin)', '[]'::jsonb,
   'Oshni hazm qilishga yordam beruvchi salqin tabiiy ayron.',
   'Sovuq ko‘pikli tabiiy ayron.',
   '/images/ayron.webp', 'generated_illustration', 8000, 'fixed', '8 000 so‘m',
   'Stakan / grafin', NULL, 5, true, false, 'Tabiiy', true, true, true, false, false, 21),

  -- 22 Uy kompoti
  ('22222222-2222-4222-8222-222222222228', '11111111-1111-4111-8111-111111111106', 'uy-kompoti', 'Uy kompoti (quruq meva / olcha)', '[]'::jsonb,
   'Quruq mevalar va olchadan tayyorlangan uy kompoti.',
   'Tabiiy quruq meva va olchadan qaynatilgan shirin uy kompoti.',
   '/images/kompot.webp', 'generated_illustration', 18000, 'fixed', '18 000 so‘m',
   '1 grafin', NULL, 5, true, false, 'Tabiiy', true, true, true, false, false, 22),

  -- 23 Tabiiy sharbat
  ('22222222-2222-4222-8222-222222222229', '11111111-1111-4111-8111-111111111106', 'tabiiy-sharbat', 'Tabiiy sharbat (1L)', '[]'::jsonb,
   'Turli mevalardan tabiiy sharbat, 1 litrlik qadoqda.',
   'Apelsin, olcha va olma mevalaridan 1 litrlik tabiiy sharbat.',
   '/images/sharbat.webp', 'generated_illustration', 16000, 'fixed', '16 000 so‘m',
   '1L', NULL, 5, true, false, NULL, true, true, true, false, false, 23),

  -- CANDIDATE A (Unpublished Draft)
  ('22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111102', 'sariyogda-tayyorlangan-xoroz', 'Sariyog‘da tayyorlangan xo‘roz', '[]'::jsonb,
   'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanishi kutilmoqda.',
   NULL,
   '/images/yurt-xorozi.webp', 'temporary_placeholder', NULL, 'on_request', 'Tasdiqlanmagan',
   'Aniqlanmagan', NULL, NULL, false, false, 'Qoralama', false, false, false, true, true, 15),

  -- CANDIDATE B (Unpublished Draft)
  ('22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111102', 'sulgun-yovvoyi-xoroz', 'Sulg‘un — yovvoyi xo‘roz', '[]'::jsonb,
   'Instagram sahifasida kuzatilgan maxsus taom nomzodi. Ega tomonidan narx va mavjudlik tasdiqlanishi kutilmoqda.',
   NULL,
   '/images/yurt-xorozi.webp', 'temporary_placeholder', NULL, 'on_request', 'Tasdiqlanmagan',
   'Aniqlanmagan', NULL, NULL, false, false, 'Qoralama', false, false, false, true, true, 16)
ON CONFLICT (slug) DO NOTHING;

-- Product Variants for Devzira palov (only 1 kg has confirmed price)
INSERT INTO product_variants (id, product_id, label_uz, unit_uz, price_uzs, price_display_uz, servings_count, online_order_enabled, is_available, is_default, display_order) VALUES
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222202', '1 kg (Tasdiqlangan)', '1 kg', 420000, '420 000 so‘m', 8, true, true, true, 1),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222202', '0,5 kg', '0,5 kg', NULL, 'Narxini telefon orqali aniqlang', NULL, false, true, false, 2),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222202', '1 porsiya', '1 porsiya', NULL, 'Narxini telefon orqali aniqlang', 1, false, true, false, 3),
  -- Suzma palov variants (no confirmed prices)
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222205', 'Porsiya', '1 porsiya', NULL, 'Buyurtma asosida', 1, false, true, true, 1),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222205', 'Kilogramm', '1 kg', NULL, 'Buyurtma asosida', NULL, false, true, false, 2)
ON CONFLICT (id) DO NOTHING;

-- Delivery Zones
INSERT INTO delivery_zones (id, name_uz, estimated_minutes, fee_uzs, fee_note_uz, is_active, display_order) VALUES
  ('44444444-4444-4444-8444-444444444401', 'Urganch shahri', NULL, NULL, 'Yetkazib berish narxi operator bilan kelishiladi.', true, 1),
  ('44444444-4444-4444-8444-444444444402', 'Urganch tumani va atrof hududlar', NULL, NULL, 'Yetkazib berish narxi va vaqti operator bilan kelishiladi.', true, 2)
ON CONFLICT (id) DO NOTHING;

-- Gallery Assets
INSERT INTO gallery_assets (id, title_uz, caption_uz, media_type, media_url, source_type, aspect_ratio, is_published, display_order) VALUES
  ('55555555-5555-4555-8555-555555555501', 'Haqiqiy Xorazm zig‘ir oshi', 'Xushbo‘y zig‘ir yog‘i va dona-dona guruch uyg‘unligi', 'image', '/images/zigir-osh.webp', 'generated_illustration', 'landscape', true, 1),
  ('55555555-5555-4555-8555-555555555502', 'Qozon boshidagi mahorat', 'Har bir qozon alohida mehr bilan damlanadi', 'image', '/images/osh-ustasi-kazan.webp', 'generated_illustration', 'portrait', true, 2),
  ('55555555-5555-4555-8555-555555555503', 'Devzira palov laganda', '8 kishilik oilaviy va do‘stlar davrasi uchun', 'image', '/images/devzira-palov.webp', 'generated_illustration', 'square', true, 3),
  ('55555555-5555-4555-8555-555555555504', 'Katta qozonda marosim oshi', 'To‘y va ziyofatlar uchun maxsus tayyorlanish', 'image', '/images/toy-oshi-kazan.webp', 'generated_illustration', 'landscape', true, 4),
  ('55555555-5555-4555-8555-555555555505', 'Chust oshi qozonda', 'Vodiydan Urganch dasturxoniga', 'image', '/images/chust-oshi.webp', 'generated_illustration', 'square', true, 5),
  ('55555555-5555-4555-8555-555555555506', 'Mehmondo‘st dasturxon', 'Urganch Zig‘ir Oshi Markazi muhiti', 'image', '/images/dasturxon-joy.webp', 'generated_illustration', 'landscape', true, 6)
ON CONFLICT (id) DO NOTHING;

-- Testimonials (Exact supplied dialect preserved)
INSERT INTO testimonials (id, author_label_uz, quote_uz, source_label_uz, is_approved, display_order) VALUES
  ('66666666-6666-4666-8666-666666666601', 'Mijoz fikri', 'Palovga gap yo‘q, hammaning palovidan zo‘r, haqiqiy zig‘ir osh shu yerda!', 'Mijoz fikri', true, 1),
  ('66666666-6666-4666-8666-666666666602', 'Mijoz fikri', 'Dim zo‘r palov, chiqonlarimiz bilan borib yeymiz hamisha, juda zo‘r!', 'Mijoz fikri', true, 2)
ON CONFLICT (id) DO NOTHING;

-- FAQ Items (11 items)
INSERT INTO faq_items (id, question_uz, answer_uz, is_published, display_order) VALUES
  ('77777777-7777-4777-8777-777777777701', 'Osh qancha vaqtda tayyor bo‘ladi?', 'Buyurtma asosidagi oshlarimiz 40 daqiqada tayyorlanadi. Katta marosimlar va maxsus taomlar uchun tayyorlanish vaqtini oldindan kelishib olamiz.', true, 1),
  ('77777777-7777-4777-8777-777777777702', 'Zig‘ir oshning bir porsiyasi qancha?', 'Zig‘ir oshning bir porsiyasi 30 000 so‘m.', true, 2),
  ('77777777-7777-4777-8777-777777777703', 'Bir kilogramm osh necha kishiga yetadi?', 'Devzira palov, Chust oshi va Lazer palovning 1 kilogrammlik buyurtmasi 8 kishiga mo‘ljallangan.', true, 3),
  ('77777777-7777-4777-8777-777777777704', 'Yarim kilogramm osh buyurtma qilish mumkinmi?', 'Devzira palovning yarim kilogrammlik va porsiyali variantlari mavjud. Narxini +998 (97) 513-01-48 raqami orqali aniqlashtiring.', true, 4),
  ('77777777-7777-4777-8777-777777777705', 'Yetkazib berish xizmati bormi?', 'Ha, yetkazib berish xizmati mavjud. Hududingiz, yetkazib berish narxi va vaqtini +998 (77) 736-08-88 raqami orqali aniqlashtiring.', true, 5),
  ('77777777-7777-4777-8777-777777777706', 'Oshni olib ketish mumkinmi?', 'Ha, buyurtmangizni oldindan kelishib, osh markazimizdan olib ketishingiz mumkin.', true, 6),
  ('77777777-7777-4777-8777-777777777707', 'To‘y va marosimlarga osh tayyorlaysizmi?', 'Ha, katta qozonlarda marosimlar uchun osh tayyorlaymiz. Mehmonlar soni va narxni oldindan kelishib olamiz.', true, 7),
  ('77777777-7777-4777-8777-777777777708', 'Joy band qilish mumkinmi?', 'Ha, joy band qilish uchun +998 (97) 513-01-48 raqamiga qo‘ng‘iroq qiling.', true, 8),
  ('77777777-7777-4777-8777-777777777709', 'Qayerda joylashgansiz?', 'Urganch, Shermatlar mahallasi, Mirishkorlar 5-berk ko‘chasi, 13. Eski mashina bozori ro‘parasida joylashganmiz.', true, 9),
  ('77777777-7777-4777-8777-777777777710', 'Ish vaqtingiz qanday?', 'Har kuni soat 08:30 dan 22:30 gacha ishlaymiz.', true, 10),
  ('77777777-7777-4777-8777-777777777711', 'Maxsus taomlar narxini qanday bilsam bo‘ladi?', 'Maxsus taomlar va kelishilgan narxdagi buyurtmalar uchun +998 (97) 513-01-48 raqami orqali bog‘laning.', true, 11)
ON CONFLICT (id) DO NOTHING;
