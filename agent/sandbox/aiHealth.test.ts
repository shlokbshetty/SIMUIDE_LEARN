import { describe, expect, it, vi } from 'vitest';
import { checkTutorHealth, DEFAULT_TUTOR_HEALTH, formatTutorFailure, parseHealthPayload } from './aiHealth';

describe('parseHealthPayload', () => {
  it('reads nested gemini and openai config fields', () => {
    expect(parseHealthPayload({ ok: true, gemini: { configured: true, provider: 'gemini', model: 'gemini-2.5-pro', speech: true } })).toEqual({
      online: true,
      provider: 'gemini',
      model: 'gemini-2.5-pro',
      speech: true,
    });
    expect(parseHealthPayload({ ok: true, gemini: { configured: true, provider: 'openai', model: 'gpt-4.1-mini', speech: false } })).toEqual({
      online: true,
      provider: 'openai',
      model: 'gpt-4.1-mini',
      speech: false,
    });
  });

  it('supports legacy geminiConfigured flag and falls back cleanly on null', () => {
    expect(parseHealthPayload({ geminiConfigured: true })).toEqual({
      online: true,
      provider: null,
      model: 'gemini-2.5-flash',
      speech: false,
    });
    expect(parseHealthPayload(null)).toEqual(DEFAULT_TUTOR_HEALTH);
  });
});

describe('checkTutorHealth', () => {
  it('returns parsed status on 200 and offline default on network/HTTP error', async () => {
    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ gemini: { configured: true, provider: 'gemini', model: 'gemini-2.5-flash', speech: true } }),
    });
    expect(await checkTutorHealth(okFetch as unknown as typeof fetch)).toEqual({
      online: true,
      provider: 'gemini',
      model: 'gemini-2.5-flash',
      speech: true,
    });

    const failFetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    expect(await checkTutorHealth(failFetch as unknown as typeof fetch)).toEqual(DEFAULT_TUTOR_HEALTH);
  });
});

describe('formatTutorFailure', () => {
  it('formats actionable messages for 503, 401/403, 429, 504, 5xx, and network errors', () => {
    expect(formatTutorFailure(503, { reason: 'GEMINI_API_KEY is not configured.' })).toContain('GEMINI_API_KEY');
    expect(formatTutorFailure(401, { error: 'Invalid key' })).toContain('key was rejected');
    expect(formatTutorFailure(429, { error: 'Quota exceeded' })).toContain('quota exceeded');
    expect(formatTutorFailure(504, {})).toContain('timed out');
    expect(formatTutorFailure(500, { error: 'Upstream failure' })).toContain('Upstream failure');
    expect(formatTutorFailure(0, {})).toContain('Could not reach');
  });
});
