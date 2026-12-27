export interface TutorHealth {
  online: boolean;
  model: string;
  speech: boolean;
}

export const DEFAULT_TUTOR_HEALTH: TutorHealth = {
  online: false,
  model: 'gemini-2.5-flash',
  speech: false,
};

/** Parse the `/api/learn/health` JSON payload into normalized Gemini status. */
export function parseHealthPayload(data: unknown): TutorHealth {
  if (!data || typeof data !== 'object') return { ...DEFAULT_TUTOR_HEALTH };
  const record = data as Record<string, unknown>;
  const gemini = record.gemini && typeof record.gemini === 'object'
    ? (record.gemini as Record<string, unknown>)
    : null;
  return {
    online: Boolean(gemini?.configured ?? record.geminiConfigured),
    model: typeof gemini?.model === 'string' && gemini.model.trim() ? gemini.model : DEFAULT_TUTOR_HEALTH.model,
    speech: Boolean(gemini?.speech),
  };
}

/** Check `/api/learn/health` without throwing on offline/unreachable servers. */
export async function checkTutorHealth(fetchFn: typeof fetch = fetch): Promise<TutorHealth> {
  try {
    const resp = await fetchFn('/api/learn/health');
    if (!resp.ok) return { ...DEFAULT_TUTOR_HEALTH };
    const data = await resp.json().catch(() => null);
    return parseHealthPayload(data);
  } catch {
    return { ...DEFAULT_TUTOR_HEALTH };
  }
}

/** Build an actionable error message from a non-OK `/api/tutor` response. */
export function formatTutorFailure(status: number, payload: unknown): string {
  const rec = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
  const detail = [rec.reason, rec.error, rec.message]
    .find((v): v is string => typeof v === 'string' && v.trim().length > 0)
    ?.trim();

  if (status === 503) {
    return detail || 'Gemini AI is not configured on this server. Add GEMINI_API_KEY and click Refresh.';
  }
  if (status === 401 || status === 403) {
    return `Gemini API key was rejected (HTTP ${status})${detail ? `: ${detail}` : '. Verify GEMINI_API_KEY and retry.'}`;
  }
  if (status === 429) {
    return `Gemini rate limit or quota exceeded (HTTP 429)${detail ? `: ${detail}` : '. Wait a moment and retry.'}`;
  }
  if (status === 504 || status === 408) {
    return `Gemini request timed out (HTTP ${status})${detail ? `: ${detail}` : '. Try again.'}`;
  }
  if (status >= 500) {
    return `Tutor server error (HTTP ${status})${detail ? `: ${detail}` : '. Try again in a moment.'}`;
  }
  if (status === 0) {
    return detail || 'Could not reach the tutor backend. Ensure the server is running and retry.';
  }
  return `Tutor request failed (HTTP ${status})${detail ? `: ${detail}` : '.'}`;
}
