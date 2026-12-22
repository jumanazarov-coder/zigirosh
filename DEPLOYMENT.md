# Urganch Zig‘ir Oshi Markazi — Deployment & Operations Guide

## 1. Environment Configuration
Copy `.env.example` to `.env.local` and configure:
- `NEXT_PUBLIC_SITE_URL`: Production URL (e.g., `https://urganchzigiroshi.uz`)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`: Supabase project credentials
- `ADMIN_SESSION_SECRET`: Strong 32+ byte random hex string (`openssl rand -hex 32`)
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, `TELEGRAM_AUTHORIZED_USER_IDS`, `TELEGRAM_WEBHOOK_SECRET`: Optional Telegram Bot credentials

> **Note:** When Supabase credentials are omitted in local development, the app automatically runs in **Local Preview SQLite Mode** (`.data/zigir-preview.db`) so all features can be tested without external dependencies. Production deployments MUST configure Supabase PostgreSQL.

## 2. Supabase Database & Storage Setup
1. Create a new Supabase project.
2. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
3. Run `supabase/seed.sql` in the Supabase SQL Editor (idempotent; safe to re-run).
4. Create a public Storage bucket named `restaurant-media` for admin image uploads.

## 3. Administrator Account Setup
Public registration is disabled by design.
- **Production (Supabase):** Create the owner user in Supabase Auth (`Authentication -> Users -> Add user`), then insert a matching row into `admin_profiles` with `role_id = 'owner'`.
- **Local Preview (SQLite):** Run:
  ```bash
  node scripts/create-admin.mjs owner@example.com "StrongPasswordHere" "Mansurbek Yusupov" owner
  ```

## 4. Telegram Bot Setup
1. Create a bot via `@BotFather` and set `TELEGRAM_BOT_TOKEN`.
2. Add the bot to your restaurant orders group/channel and set `TELEGRAM_ADMIN_CHAT_ID`.
3. Set `TELEGRAM_AUTHORIZED_USER_IDS` to comma-separated numeric Telegram user IDs of authorized staff.
4. Register the webhook:
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<DOMAIN>/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>`

## 5. Replacing Placeholder Illustrations
All initial food images in `public/images/` are temporary generated illustrations.
To replace them with real restaurant photography:
1. Log in to `/admin` -> **Taomlar** or **Galereya**.
2. Upload real photos or update `image_url` and change `image_source_type` to `original_photo`.

## 6. Backup & Recovery
- Enable daily automated Point-in-Time / scheduled backups in Supabase.
- Never delete historical `orders` or `order_items`; price snapshots preserve historical order totals even when menu prices change.

## 7. Production-Readiness Checklist
- [ ] Supabase PostgreSQL connected & `001_initial_schema.sql` + `seed.sql` applied
- [ ] `ADMIN_SESSION_SECRET` set to a cryptographically random value
- [ ] Owner account created in Supabase Auth + `admin_profiles`
- [ ] Telegram bot token & webhook configured and tested
- [ ] Original restaurant photos uploaded and `image_source_type` updated
- [ ] `NEXT_PUBLIC_SITE_URL` set to production domain
