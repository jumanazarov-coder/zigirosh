import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import type { AdminRoleId } from '@/types/database';
import { getAdminProfileByEmail, upsertAdminProfileLocal } from '@/lib/db/repository';
import { getSupabaseAdminClient, isSupabaseConfigured } from '@/lib/db/supabase';

const COOKIE_NAME = 'zigir_admin_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

// Deterministic fallback secret when ADMIN_SESSION_SECRET is not set so all
// Next.js route bundles and workers verify the same token identically.
const fallbackSecret = crypto
  .createHash('sha256')
  .update(`${process.cwd()}:zigir-admin-session-v1`)
  .digest('hex');

function getSessionSecret(): string {
  return (process.env.ADMIN_SESSION_SECRET || '').trim() || fallbackSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export interface AdminSession {
  email: string;
  fullName: string;
  roleId: AdminRoleId;
  exp: number;
}

function signSession(payload: AdminSession): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifySessionToken(token: string): AdminSession | null {
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as AdminSession;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function ensureBootstrapAdminIfConfigured() {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || '').trim();
  const password = (process.env.ADMIN_BOOTSTRAP_PASSWORD || '').trim();
  const fullName = (process.env.ADMIN_BOOTSTRAP_NAME || 'Mansurbek Yusupov').trim();
  if (!email || !password || isSupabaseConfigured()) return;

  try {
    const existing = await getAdminProfileByEmail(email);
    if (!existing) {
      await upsertAdminProfileLocal(email, fullName, 'owner', hashPassword(password));
    }
  } catch {
    // Non-fatal in serverless/read-only environments
  }
}

export async function authenticateAdmin(email: string, password: string): Promise<AdminSession | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const bootstrapEmail = (process.env.ADMIN_BOOTSTRAP_EMAIL || '').trim().toLowerCase();
  const bootstrapPass = (process.env.ADMIN_BOOTSTRAP_PASSWORD || '').trim();
  const bootstrapName = (process.env.ADMIN_BOOTSTRAP_NAME || 'Mansurbek Yusupov').trim();

  // 1. Always support configured ADMIN_BOOTSTRAP_EMAIL + ADMIN_BOOTSTRAP_PASSWORD
  //    (works regardless of whether admin_profiles table is empty or Supabase Auth is used)
  if (bootstrapEmail && bootstrapPass && normalizedEmail === bootstrapEmail) {
    const a = Buffer.from(password);
    const b = Buffer.from(bootstrapPass);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return {
        email: bootstrapEmail,
        fullName: bootstrapName,
        roleId: 'owner',
        exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
      };
    }
  }

  await ensureBootstrapAdminIfConfigured();

  if (isSupabaseConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      const { data, error } = await sb.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (!error && data.user) {
        const profile = await getAdminProfileByEmail(normalizedEmail);
        if (profile && profile.is_active) {
          return {
            email: profile.email,
            fullName: profile.full_name,
            roleId: profile.role_id,
            exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
          };
        }
      }
    } catch {
      // Fall through cleanly
    }
    return null;
  }

  const profile = await getAdminProfileByEmail(normalizedEmail);
  if (profile && profile.is_active && profile.password_hash) {
    if (!verifyPassword(password, profile.password_hash)) return null;
    return {
      email: profile.email,
      fullName: profile.full_name,
      roleId: profile.role_id,
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    };
  }

  return null;
}

export async function setAdminSessionCookie(session: AdminSession, req?: NextRequest) {
  const cookieStore = await cookies();
  const isHttps = req
    ? req.headers.get('x-forwarded-proto') === 'https' || req.url.startsWith('https://')
    : false;
  cookieStore.set(COOKIE_NAME, signSession(session), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAdmin(allowedRoles?: AdminRoleId[]): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error('UNAUTHORIZED');
  }
  if (allowedRoles && !allowedRoles.includes(session.roleId)) {
    throw new Error('FORBIDDEN');
  }
  return session;
}
