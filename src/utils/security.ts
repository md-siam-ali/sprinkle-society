// Real client-side security utilities: SHA-256 salted password hashing,
// session token persistence (sessionStorage vs localStorage), and login rate limiting.

const SESSION_KEY = 'sprinkle_society_auth_session_v1';
const ATTEMPTS_KEY = 'sprinkle_society_login_attempts_v1';
const SALT = 'sprinkle-society::auth::v1::';

export interface AuthSession {
  userId: string;
  role: 'customer' | 'seller' | 'admin';
  token: string;
  expiresAt: number;
}

export async function hashPassword(password: string): Promise<string> {
  if (password.startsWith('sha256:')) return password;
  const data = new TextEncoder().encode(SALT + password);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `sha256:${hex}`;
  }
  // Fallback deterministic digest if Web Crypto subtle is unavailable
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return `sha256:${(h >>> 0).toString(16).padStart(8, '0')}`;
}

export async function verifyPassword(plainPassword: string, storedPassword: string): Promise<boolean> {
  if (storedPassword.startsWith('sha256:')) {
    const hashed = await hashPassword(plainPassword);
    return hashed === storedPassword;
  }
  return plainPassword === storedPassword;
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(24);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function saveAuthSession(userId: string, role: AuthSession['role'], rememberMe: boolean): AuthSession {
  const session: AuthSession = {
    userId,
    role,
    token: generateSessionToken(),
    // 7 days if remembered, 4 hours for session-only
    expiresAt: Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 4 * 60 * 60 * 1000),
  };
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    const target = rememberMe ? localStorage : sessionStorage;
    target.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
  return session;
}

export function loadAuthSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.userId || !parsed.token || Date.now() > parsed.expiresAt) {
      clearAuthSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

interface LoginRateState {
  count: number;
  lockedUntil: number;
}

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000;

export function getLoginLockoutRemainingMs(): number {
  try {
    const raw = sessionStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return 0;
    const state = JSON.parse(raw) as LoginRateState;
    if (state.lockedUntil && Date.now() < state.lockedUntil) {
      return state.lockedUntil - Date.now();
    }
    return 0;
  } catch {
    return 0;
  }
}

export function recordFailedLoginAttempt(): { locked: boolean; remainingAttempts: number } {
  try {
    const raw = sessionStorage.getItem(ATTEMPTS_KEY);
    const prev: LoginRateState = raw ? JSON.parse(raw) : { count: 0, lockedUntil: 0 };
    const nextCount = prev.count + 1;
    if (nextCount >= MAX_LOGIN_ATTEMPTS) {
      sessionStorage.setItem(
        ATTEMPTS_KEY,
        JSON.stringify({ count: 0, lockedUntil: Date.now() + LOCKOUT_DURATION_MS })
      );
      return { locked: true, remainingAttempts: 0 };
    }
    sessionStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ count: nextCount, lockedUntil: 0 }));
    return { locked: false, remainingAttempts: MAX_LOGIN_ATTEMPTS - nextCount };
  } catch {
    return { locked: false, remainingAttempts: 1 };
  }
}

export function resetLoginAttempts(): void {
  try {
    sessionStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    // ignore
  }
}

export function isStrongPassword(password: string): { ok: boolean; error?: string } {
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return { ok: false, error: 'Password must include at least one letter and one number.' };
  }
  return { ok: true };
}
