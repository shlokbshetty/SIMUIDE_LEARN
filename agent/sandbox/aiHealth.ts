export interface TutorHealth {
  online: boolean;
  provider: 'openai' | 'gemini' | null;
  model: string;
  speech: boolean;
}

export const DEFAULT_TUTOR_HEALTH: TutorHealth = {
  online: false,
  provider: null,
  model: 'gemini-2.5-flash',
  speech: false,
};

/** Parse the `/api/learn/health` JSON payload into normalized LLM status. */
export function parseHealthPayload(data: unknown): TutorHealth {
  if (!data || typeof data !== 'object') return { ...DEFAULT_TUTOR_HEALTH };
  const record = data as Record<string, unknown>;
  const gemini = record.gemini && typeof record.gemini === 'object'
    ? (record.gemini as Record<string, unknown>)
    : null;
  const provider = gemini?.provider === 'openai' || gemini?.provider === 'gemini'
    ? gemini.provider
    : (gemini?.configured ? 'gemini' : null);
  return {
    online: Boolean(gemini?.configured ?? record.geminiConfigured),
    provider,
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
    return detail || 'No AI model is configured on this server. Add OPENAI_API_KEY / GPT_API_KEY or GEMINI_API_KEY to .env and restart.';
  }
  if (status === 401 || status === 403) {
    return `AI API key was rejected (HTTP ${status})${detail ? `: ${detail}` : '. Verify your API key in .env and retry.'}`;
  }
  if (status === 429) {
    return `AI rate limit or quota exceeded (HTTP 429)${detail ? `: ${detail}` : '. Wait a moment and retry.'}`;
  }
  if (status === 504 || status === 408) {
    return `AI request timed out (HTTP ${status})${detail ? `: ${detail}` : '. Try again.'}`;
  }
  if (status >= 500) {
    return `Tutor server error (HTTP ${status})${detail ? `: ${detail}` : '. Try again in a moment.'}`;
  }
  if (status === 0) {
    return detail || 'Could not reach the tutor backend. Ensure the server is running and retry.';
  }
  return `Tutor request failed (HTTP ${status})${detail ? `: ${detail}` : '.'}`;
}
