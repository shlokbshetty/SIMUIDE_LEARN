export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
}

const MALE_VOICE_RE = /\b(David|Mark|Guy|Ryan|Andrew|Brian|Christopher|Eric|Roger|Steffan|Daniel|George|Thomas|Oliver|Liam|William|James|Arthur|Ravi|Prabhat|Rishi|Male)\b/i;

const RANKED_FEMALE_PATTERNS: Array<[RegExp, number]> = [
  [/\bAva\b.*(Natural|Online)|AvaMultilingual/i, 120],
  [/\bAria\b.*(Natural|Online)/i, 118],
  [/\bJenny\b.*(Natural|Online)/i, 116],
  [/\bEmma\b.*(Natural|Online)/i, 114],
  [/\bSonia\b.*(Natural|Online)/i, 110],
  [/\bLibby\b.*(Natural|Online)/i, 108],
  [/\b(Neerja|Natasha|Clara|Molly)\b.*(Natural|Online)/i, 105],
  [/Google UK English Female/i, 95],
  [/Google US English/i, 88],
  [/\b(Samantha|Karen|Victoria|Serena|Allison|Tessa|Moira|Fiona|Veena)\b/i, 80],
  [/(Natural|Online)/i, 65],
  [/\b(Zira|Hazel|Susan|Catherine|Heera)\b/i, 50],
];

const NATURAL_TIMBRE_RE = /(Natural|Online|Google|Samantha|Karen|Victoria|Serena)/i;

/** Pick the most natural-sounding free female English voice available in the browser. */
export function pickBestFemaleVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  if (!voices || voices.length === 0) return null;
  const english = voices.filter((v) => /^en([-_]|$)/i.test(v.lang || ''));
  const pool = english.length > 0 ? english : [...voices];
  const nonMale = pool.filter((v) => !MALE_VOICE_RE.test(v.name || ''));
  const candidates = nonMale.length > 0 ? nonMale : pool;

  let best: T | null = null;
  let bestScore = -1;
  for (const v of candidates) {
    let score = /^en[-_]US/i.test(v.lang || '') ? 10 : /^en[-_]GB/i.test(v.lang || '') ? 8 : 5;
    for (const [re, pts] of RANKED_FEMALE_PATTERNS) {
      if (re.test(v.name || '')) {
        score += pts;
        break;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }
  return best;
}

/** Apply the best available female voice and natural pitch/rate to a SpeechSynthesisUtterance. */
export function applyFemaleVoice(
  utterance: { voice?: unknown; lang: string; rate?: number; pitch?: number },
  synth: { getVoices?: () => VoiceLike[] } | null | undefined,
  fallbackLang = 'en-US'
): VoiceLike | null {
  const voices = typeof synth?.getVoices === 'function' ? synth.getVoices() : [];
  const picked = pickBestFemaleVoice(voices);
  if (picked) {
    utterance.voice = picked;
    utterance.lang = picked.lang || fallbackLang;
  } else {
    utterance.lang = fallbackLang;
  }
  const isNatural = picked ? NATURAL_TIMBRE_RE.test(picked.name || '') : false;
  utterance.rate = isNatural ? 1.0 : 1.02;
  utterance.pitch = isNatural ? 1.0 : 1.04;
  return picked;
}
