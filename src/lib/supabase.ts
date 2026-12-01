import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { SeniorPlan } from '../logic/plan';
import { getState, migrateLegacyFields, onPersist, setState, type AppState } from '../state/store';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Supabase 설정이 없으면 데모 모드 (브라우저에만 저장, 예시 선배 답변) */
export const LIVE = Boolean(url && anon);
export const supabase: SupabaseClient | null = LIVE ? createClient(url!, anon!, { auth: { persistSession: true, detectSessionInUrl: true } }) : null;
export const FUNCTIONS_URL = LIVE ? `${url}/functions/v1` : '';

export async function accessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/** 로그인 전에도 채팅·저장이 되도록 익명 세션으로 시작한다 */
export async function ensureSession() {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  if (!data.session) await supabase.auth.signInAnonymously().catch(() => undefined);
}

export async function signInWithGoogle() {
  if (!supabase) {
    setState({ user: { id: 'demo', email: 'demo@skku.edu', name: '데모', demo: true } });
    return;
  }
  const redirectTo = window.location.href.split('#')[0];
  await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { hd: 'skku.edu' } } });
}

export async function signInWithEmail(email: string): Promise<string | null> {
  if (!supabase) {
    setState({ user: { id: 'demo', email, demo: true } });
    return null;
  }
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href.split('#')[0] } });
  return error ? error.message : null;
}

// ── 이메일 회원가입 · 로그인 ──
// 데모 모드에서는 이 브라우저에만 계정을 둔다 (비밀번호는 SHA-256으로만 보관)
const DEMO_USERS = 'sw-mbti:demo-users';
type DemoUsers = Record<string, { name: string; hash: string; id: string }>;
const readDemo = (): DemoUsers => {
  try {
    return JSON.parse(localStorage.getItem(DEMO_USERS) ?? '{}');
  } catch {
    return {};
  }
};
async function sha(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** 성공하면 null, 메일 확인이 필요하면 'confirm', 실패하면 안내 문구 */
export async function signUpWithEmail(name: string, email: string, password: string): Promise<string | null> {
  const key = email.toLowerCase();
  if (!supabase) {
    const users = readDemo();
    if (users[key]) return '이미 가입한 이메일이에요. 로그인해 주세요.';
    const id = `demo-${Math.random().toString(36).slice(2, 10)}`;
    users[key] = { name, hash: await sha(password), id };
    localStorage.setItem(DEMO_USERS, JSON.stringify(users));
    setState({ user: { id, email: key, name, demo: true } });
    return null;
  }
  const { data, error } = await supabase.auth.signUp({ email: key, password, options: { data: { name }, emailRedirectTo: window.location.href.split('#')[0] } });
  if (error) return error.message.includes('registered') ? '이미 가입한 이메일이에요. 로그인해 주세요.' : error.message;
  if (!data.session) return 'confirm';
  setState({ user: { id: data.user!.id, email: key, name } });
  return null;
}

export async function signInWithPassword(email: string, password: string): Promise<string | null> {
  const key = email.toLowerCase();
  if (!supabase) {
    const u = readDemo()[key];
    if (!u || u.hash !== (await sha(password))) return '이메일 또는 비밀번호가 맞지 않아요.';
    setState({ user: { id: u.id, email: key, name: u.name, demo: true } });
    return null;
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email: key, password });
  if (error) return '이메일 또는 비밀번호가 맞지 않아요.';
  setState({ user: { id: data.user.id, email: key, name: (data.user.user_metadata?.name as string | undefined) ?? undefined } });
  return null;
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
  setState({ user: null });
}

// ── 계정에 상태 저장 (로그인한 사용자만) ──
let timer: number | undefined;
function snapshot(s: AppState) {
  const { user: _u, ...rest } = s;
  return rest;
}

export function startSync() {
  if (!supabase) return;
  supabase.auth.onAuthStateChange(async (_e, session) => {
    const u = session?.user;
    if (!u || u.is_anonymous) {
      if (getState().user && !getState().user?.demo) setState({ user: null });
      return;
    }
    const meta = u.user_metadata ?? {};
    setState({ user: { id: u.id, email: u.email ?? undefined, name: (meta.name ?? meta.full_name ?? meta.given_name) as string | undefined } });
    // 계정에 저장된 상태가 있고 이 기기에 결과가 없으면 불러온다
    const { data } = await supabase.from('user_state').select('state').eq('user_id', u.id).maybeSingle();
    if (data?.state && !getState().result) setState({ ...migrateLegacyFields(data.state as Partial<AppState>) });
  });
  onPersist((s) => {
    if (!s.user || s.user.demo) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      supabase!.from('user_state').upsert({ user_id: s.user!.id, state: snapshot(s), updated_at: new Date().toISOString() }).then(() => undefined);
    }, 800);
  });
}

/** 22 저장(export): 최종 플랜을 plans 테이블에 남긴다 */
export async function exportPlan() {
  const s = getState();
  if (!supabase || !s.user || s.user.demo || !s.saved) return;
  await supabase.from('plans').insert({
    user_id: s.user.id,
    type_code: s.result?.code,
    persona: s.saved.persona,
    plan: s.saved.plan,
    changes: s.changes,
    saved_at: s.saved.at,
  });
}

/** 저장한 플랜을 DB에서 다시 불러온다 (선배와 플랜 이야기 다시 시작용). 데모 모드면 null */
export async function loadSavedPlan(): Promise<SeniorPlan | null> {
  const s = getState();
  if (!supabase || !s.user || s.user.demo) return null;
  const { data } = await supabase.from('plans').select('plan').eq('user_id', s.user.id).order('saved_at', { ascending: false }).limit(1).maybeSingle();
  return data?.plan ? migrateLegacyFields(data.plan as SeniorPlan) : null;
}
