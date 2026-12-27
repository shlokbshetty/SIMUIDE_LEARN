/** How Pico sounds: chosen in the voice menu and remembered in this browser. */
import { SPEEDS, TONES, VOICES } from '../core/voices.mjs';

export interface VoiceSettings {
  voice: string;
  tone: keyof typeof TONES;
  speed: number;
}

const KEY = 'simuide.pico.voice.v1';
export const DEFAULT_VOICE: VoiceSettings = { voice: VOICES[0], tone: 'warm', speed: 1 };

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** Saved settings, with anything missing or no longer offered set to its default. */
export function loadVoiceSettings(storage: Store = localStorage): VoiceSettings {
  let saved: Partial<VoiceSettings> = {};
  try {
    saved = JSON.parse(storage.getItem(KEY) ?? '{}') ?? {};
  } catch { /* unreadable: start again */ }
  return {
    voice: VOICES.includes(saved.voice!) ? saved.voice! : DEFAULT_VOICE.voice,
    tone: Object.keys(TONES).includes(saved.tone!) ? saved.tone! : DEFAULT_VOICE.tone,
    speed: SPEEDS.includes(saved.speed!) ? saved.speed! : DEFAULT_VOICE.speed,
  };
}

export function saveVoiceSettings(settings: VoiceSettings, storage: Store = localStorage): void {
  try {
    storage.setItem(KEY, JSON.stringify(settings));
  } catch { /* private window or full: the choice lasts until the page closes */ }
}
