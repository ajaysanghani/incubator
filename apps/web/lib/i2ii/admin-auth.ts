import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { features, readConfig } from './config';
import { getDb } from './db';
import { readToken, signToken } from './tokens';

const COOKIE = 'i2ii_admin';
const SESSION_HOURS = 8;
/** Works only with the in-memory demo database, which holds no real data. */
const DEMO_PASSWORD = 'demo-password';

export interface Admin {
  email: string;
  role: 'admin' | 'viewer';
}

async function verifiedEmail(email: string, password: string): Promise<string | null> {
  const config = readConfig();
  if (config.demo) return password === DEMO_PASSWORD ? email : null;
  if (!config.supabase?.publishableKey) return null;
  const auth = createClient(config.supabase.url, config.supabase.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth;
  const { data, error } = await auth.signInWithPassword({ email, password });
  if (error || !data.user?.email_confirmed_at) return null;
  return data.user.email?.toLowerCase() ?? null;
}

/** Supabase checks the password; the i2ii_admins table decides who is let in. */
export async function signIn(email: string, password: string): Promise<boolean> {
  const verified = await verifiedEmail(email, password);
  if (!verified || !(await (await getDb()).adminRole(verified))) return false;
  const maxAge = SESSION_HOURS * 3600;
  const token = signToken({ use: 'admin', sub: verified, exp: Date.now() + maxAge * 1000 });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: !readConfig().demo,
    sameSite: 'lax',
    path: '/admin',
    maxAge,
  });
  return true;
}

export async function signOut(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: '/admin' });
}

/** Reads the role on every request, so removing someone from i2ii_admins takes effect at once. */
export async function currentAdmin(): Promise<Admin | null> {
  if (!features().submissions) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = readToken(token, 'admin');
  if (!session.ok) return null;
  const role = await (await getDb()).adminRole(session.payload.sub);
  return role && { email: session.payload.sub, role };
}

export async function requireAdmin(role: Admin['role'] = 'viewer'): Promise<Admin> {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  if (role === 'admin' && admin.role !== 'admin') throw new Error('Not allowed');
  return admin;
}
