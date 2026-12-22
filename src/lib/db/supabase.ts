import { createClient } from '@supabase/supabase-js';

function getEnvValue(name: string): string {
  return (process.env[name] || '').trim();
}

function getJwtRole(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
    const payload = JSON.parse(payloadJson) as { role?: unknown };
    return typeof payload.role === 'string' ? payload.role : null;
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    getEnvValue('NEXT_PUBLIC_SUPABASE_URL') &&
      getEnvValue('NEXT_PUBLIC_SUPABASE_ANON_KEY') &&
      getEnvValue('SUPABASE_SERVICE_ROLE_KEY')
  );
}

export function getSupabaseAdminClient() {
  const url = getEnvValue('NEXT_PUBLIC_SUPABASE_URL');
  const key = getEnvValue('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) {
    throw new Error('Supabase credentials are not configured.');
  }
  const jwtRole = getJwtRole(key);
  if (jwtRole === 'anon') {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY o‘rniga anon kalit kiritilgan (RLS yozishni bloklaydi). Server muhit o‘zgaruvchisiga service_role kalitini kiriting.'
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getSupabasePublicClient() {
  const url = getEnvValue('NEXT_PUBLIC_SUPABASE_URL');
  const key = getEnvValue('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!url || !key) {
    throw new Error('Supabase public credentials are not configured.');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
