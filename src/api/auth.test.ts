import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AUTH_TOKEN_KEY,
  authHeaders,
  fetchCurrentUser,
  getAuthToken,
  loginAccount,
  logoutAccount,
  registerAccount,
  setAuthToken,
} from './auth';

describe('auth client helpers', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
        removeItem: (k: string) => { store.delete(k); },
      },
    });
  });

  it('persists tokens and builds Authorization headers', () => {
    expect(getAuthToken()).toBeNull();
    expect(authHeaders()).toEqual({});
    setAuthToken('abc.def.ghi');
    expect(getAuthToken()).toBe('abc.def.ghi');
    expect(authHeaders()).toEqual({ Authorization: 'Bearer abc.def.ghi' });
    logoutAccount();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
  });

  it('registers, logs in, fetches /me, and clears expired tokens on 401', async () => {
    const regFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: 'tok-1', user: { id: 'u1', username: 'alice', email: 'a@x.com' } }),
    });
    const reg = await registerAccount({ username: 'alice', email: 'a@x.com', password: 'password123' }, regFetch as unknown as typeof fetch);
    expect(reg.user.username).toBe('alice');
    expect(getAuthToken()).toBe('tok-1');

    const loginFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: 'tok-2', user: { id: 'u1', username: 'alice', email: 'a@x.com' } }),
    });
    const logged = await loginAccount({ identifier: 'alice', password: 'password123' }, loginFetch as unknown as typeof fetch);
    expect(logged.token).toBe('tok-2');

    const me401 = vi.fn().mockResolvedValue({ ok: false, status: 401 });
    expect(await fetchCurrentUser(me401 as unknown as typeof fetch)).toBeNull();
    expect(getAuthToken()).toBeNull();
  });
});
