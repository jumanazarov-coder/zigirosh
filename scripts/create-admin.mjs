import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const email = process.argv[2];
const password = process.argv[3];
const fullName = process.argv[4] || 'Mansurbek Yusupov';
const roleId = process.argv[5] || 'owner';

if (!email || !password) {
  console.error('Usage: node scripts/create-admin.mjs <email> <password> [fullName] [roleId]');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const derived = crypto.scryptSync(password, salt, 64).toString('hex');
const passwordHash = `${salt}:${derived}`;

const dataDir = path.join(process.cwd(), '.data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'zigir-preview.db');

const db = new DatabaseSync(dbPath);
const existing = db.prepare('SELECT id FROM admin_profiles WHERE lower(email) = lower(?)').get(email);
if (existing) {
  db.prepare('UPDATE admin_profiles SET full_name = ?, role_id = ?, password_hash = ?, is_active = 1 WHERE lower(email) = lower(?)')
    .run(fullName, roleId, passwordHash, email);
} else {
  db.prepare('INSERT INTO admin_profiles (id, email, full_name, role_id, password_hash, is_active) VALUES (?, ?, ?, ?, ?, 1)')
    .run(crypto.randomUUID(), email.toLowerCase(), fullName, roleId, passwordHash);
}
console.log(`Admin user configured: ${email} (${roleId})`);
