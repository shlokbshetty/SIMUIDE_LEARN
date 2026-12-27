export const GUEST_STORAGE_KEY = 'simuide.guest.v1';
export const DEVICE_ID_KEY = 'simuide.deviceId.v1';
export const GUEST_DURATION_MS = 60 * 60 * 1000; // 1 hour
export const GUEST_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface GuestRecord {
  deviceId: string;
  sessionStartedAt: number;
  expiresAt: number;
  cooldownUntil: number;
}

export interface GuestStatus {
  active: boolean;
  canStart: boolean;
  expiredInCooldown: boolean;
  remainingMs: number;
  cooldownRemainingMs: number;
  expiresAt: number | null;
  cooldownUntil: number | null;
}

export function getOrCreateDeviceId(storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): string {
  try {
    const existing = storage?.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `dev-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
    storage?.setItem(DEVICE_ID_KEY, id);
    return id;
  } catch {
    return 'browser-device';
  }
}

export function readGuestRecord(storage: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): GuestRecord | null {
  try {
    const raw = storage?.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GuestRecord>;
    if (!parsed || typeof parsed.expiresAt !== 'number' || typeof parsed.cooldownUntil !== 'number') return null;
    return {
      deviceId: String(parsed.deviceId || 'browser-device'),
      sessionStartedAt: Number(parsed.sessionStartedAt || parsed.expiresAt - GUEST_DURATION_MS),
      expiresAt: parsed.expiresAt,
      cooldownUntil: parsed.cooldownUntil,
    };
  } catch {
    return null;
  }
}

export function computeGuestStatus(record: GuestRecord | null, now = Date.now()): GuestStatus {
  if (!record || now >= record.cooldownUntil) {
    return {
      active: false,
      canStart: true,
      expiredInCooldown: false,
      remainingMs: 0,
      cooldownRemainingMs: 0,
      expiresAt: null,
      cooldownUntil: null,
    };
  }
  const active = now < record.expiresAt;
  return {
    active,
    canStart: active,
    expiredInCooldown: !active,
    remainingMs: active ? record.expiresAt - now : 0,
    cooldownRemainingMs: Math.max(0, record.cooldownUntil - now),
    expiresAt: record.expiresAt,
    cooldownUntil: record.cooldownUntil,
  };
}

export function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export async function startGuestSession(
  now = Date.now(),
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null,
  fetchFn: typeof fetch | null = typeof fetch !== 'undefined' ? fetch : null
): Promise<{ ok: boolean; status: GuestStatus; error?: string }> {
  const deviceId = getOrCreateDeviceId(storage);
  const localRec = readGuestRecord(storage);
  const localStatus = computeGuestStatus(localRec, now);

  if (localStatus.expiredInCooldown) {
    return {
      ok: false,
      status: localStatus,
      error: `Guest limit reached (1h per 24h). Try again in ${formatRemaining(localStatus.cooldownRemainingMs)} or sign in with Google.`,
    };
  }

  if (fetchFn) {
    try {
      const resp = await fetchFn('/api/auth/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-device-id': deviceId },
        body: JSON.stringify({ deviceId }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.status === 429 && data) {
        const rec: GuestRecord = {
          deviceId,
          sessionStartedAt: now - GUEST_DURATION_MS,
          expiresAt: now - 1,
          cooldownUntil: Number(data.cooldownUntil || now + GUEST_COOLDOWN_MS),
        };
        try { storage?.setItem(GUEST_STORAGE_KEY, JSON.stringify(rec)); } catch { /* noop */ }
        const status = computeGuestStatus(rec, now);
        return { ok: false, status, error: data.error || 'Guest limit reached (1h per 24h).' };
      }
      if (resp.ok && data?.ok) {
        const rec: GuestRecord = {
          deviceId,
          sessionStartedAt: Number(data.expiresAt) - GUEST_DURATION_MS,
          expiresAt: Number(data.expiresAt),
          cooldownUntil: Number(data.cooldownUntil),
        };
        try { storage?.setItem(GUEST_STORAGE_KEY, JSON.stringify(rec)); } catch { /* noop */ }
        return { ok: true, status: computeGuestStatus(rec, now) };
      }
    } catch {
      // Offline / static fallback
    }
  }

  if (localStatus.active && localRec) {
    return { ok: true, status: localStatus };
  }

  const rec: GuestRecord = {
    deviceId,
    sessionStartedAt: now,
    expiresAt: now + GUEST_DURATION_MS,
    cooldownUntil: now + GUEST_COOLDOWN_MS,
  };
  try { storage?.setItem(GUEST_STORAGE_KEY, JSON.stringify(rec)); } catch { /* noop */ }
  return { ok: true, status: computeGuestStatus(rec, now) };
}
