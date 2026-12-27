export const GUEST_STORAGE_KEY = "simuide.guest.v1";
export const DEVICE_ID_KEY = "simuide.deviceId.v1";
export const GUEST_DURATION_MS = 60 * 60 * 1000;
export const GUEST_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function getOrCreateDeviceId() {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const id = crypto.randomUUID ? crypto.randomUUID() : `dev-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
    return id;
  } catch {
    return "browser-device";
  }
}

export function readGuestRecord() {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.expiresAt !== "number" || typeof parsed.cooldownUntil !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function computeGuestStatus(record, now = Date.now()) {
  if (!record || now >= record.cooldownUntil) {
    return { active: false, canStart: true, expiredInCooldown: false, remainingMs: 0, cooldownRemainingMs: 0 };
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

export function formatRemaining(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export async function startGuestSession(now = Date.now()) {
  const deviceId = getOrCreateDeviceId();
  const localStatus = computeGuestStatus(readGuestRecord(), now);
  if (localStatus.expiredInCooldown) {
    return {
      ok: false,
      status: localStatus,
      error: `Guest limit reached (1h per 24h). Try again in ${formatRemaining(localStatus.cooldownRemainingMs)} or sign in with Google.`,
    };
  }
  try {
    const resp = await fetch("/api/auth/guest", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-device-id": deviceId },
      body: JSON.stringify({ deviceId }),
    });
    const data = await resp.json().catch(() => null);
    if (resp.status === 429 && data) {
      const rec = { deviceId, sessionStartedAt: now - GUEST_DURATION_MS, expiresAt: now - 1, cooldownUntil: Number(data.cooldownUntil || now + GUEST_COOLDOWN_MS) };
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(rec));
      return { ok: false, status: computeGuestStatus(rec, now), error: data.error };
    }
    if (resp.ok && data?.ok) {
      const rec = { deviceId, sessionStartedAt: data.expiresAt - GUEST_DURATION_MS, expiresAt: data.expiresAt, cooldownUntil: data.cooldownUntil };
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(rec));
      return { ok: true, status: computeGuestStatus(rec, now) };
    }
  } catch {}
  if (localStatus.active) return { ok: true, status: localStatus };
  const rec = { deviceId, sessionStartedAt: now, expiresAt: now + GUEST_DURATION_MS, cooldownUntil: now + GUEST_COOLDOWN_MS };
  try { localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(rec)); } catch {}
  return { ok: true, status: computeGuestStatus(rec, now) };
}
