import { describe, expect, it } from 'vitest';
import {
  computeGuestStatus,
  formatRemaining,
  GUEST_COOLDOWN_MS,
  GUEST_DURATION_MS,
  startGuestSession,
} from './guestSession';

function makeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
  };
}

describe('guestSession (1h per device per 24h)', () => {
  it('starts a 1-hour guest pass and blocks re-use until 24h cooldown passes', async () => {
    const storage = makeStorage();
    const t0 = 1_700_000_000_000;

    const first = await startGuestSession(t0, storage, null);
    expect(first.ok).toBe(true);
    expect(first.status.active).toBe(true);
    expect(first.status.remainingMs).toBe(GUEST_DURATION_MS);

    // 30 minutes later: still active
    const mid = await startGuestSession(t0 + 30 * 60 * 1000, storage, null);
    expect(mid.ok).toBe(true);
    expect(mid.status.active).toBe(true);

    // 61 minutes later: expired, inside 24h cooldown -> rejected
    const expired = await startGuestSession(t0 + 61 * 60 * 1000, storage, null);
    expect(expired.ok).toBe(false);
    expect(expired.status.expiredInCooldown).toBe(true);
    expect(expired.error).toContain('Guest limit reached');

    // 24h + 1s later: allowed again
    const reset = await startGuestSession(t0 + GUEST_COOLDOWN_MS + 1000, storage, null);
    expect(reset.ok).toBe(true);
    expect(reset.status.active).toBe(true);
  });

  it('formats remaining durations and handles null record', () => {
    expect(computeGuestStatus(null).canStart).toBe(true);
    expect(formatRemaining(59 * 60 * 1000)).toBe('59m 0s');
    expect(formatRemaining(2 * 3600 * 1000 + 5 * 60 * 1000)).toBe('2h 5m');
  });
});
