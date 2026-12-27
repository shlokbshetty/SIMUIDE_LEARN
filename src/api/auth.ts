export interface AuthUser {
  id: string;
  username: string;
  email: string;
}

export const AUTH_TOKEN_KEY = 'simuide-auth-token';

export function getAuthToken(): string | null {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    return token && token.trim() ? token : null;
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token && token.trim()) localStorage.setItem(AUTH_TOKEN_KEY, token.trim());
    else localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Ignore storage quota/access errors.
  }
}

export function authHeaders(token: string | null = getAuthToken()): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function registerAccount(
  data: { username: string; email: string; password: string },
  fetchFn: typeof fetch = fetch
): Promise<{ token: string; user: AuthUser }> {
  const res = await fetchFn('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.token) {
    throw new Error(body?.error || `Registration failed (HTTP ${res.status})`);
  }
  setAuthToken(body.token);
  return { token: body.token, user: body.user };
}

export async function loginAccount(
  data: { identifier: string; password: string },
  fetchFn: typeof fetch = fetch
): Promise<{ token: string; user: AuthUser }> {
  const res = await fetchFn('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.token) {
    throw new Error(body?.error || `Sign in failed (HTTP ${res.status})`);
  }
  setAuthToken(body.token);
  return { token: body.token, user: body.user };
}

export async function fetchCurrentUser(fetchFn: typeof fetch = fetch): Promise<AuthUser | null> {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetchFn('/api/auth/me', { headers: authHeaders(token) });
    if (!res.ok) {
      if (res.status === 401) setAuthToken(null);
      return null;
    }
    const body = await res.json().catch(() => null);
    return body?.user ?? null;
  } catch {
    return null;
  }
}

export function logoutAccount(): void {
  setAuthToken(null);
}
