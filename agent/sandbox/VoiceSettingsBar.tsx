import { SPEEDS, TONES, VOICES } from '../core/voices.mjs';
import type { VoiceSettings } from './voiceSettings';

interface Props {
  settings: VoiceSettings;
  onChange: (settings: VoiceSettings) => void;
  /** Whether Gemini speech is available. Without it the browser speaks, in its own voice. */
  cloudVoices: boolean;
  darkMode: boolean;
}

export function VoiceSettingsBar({ settings, onChange, cloudVoices, darkMode }: Props) {
  const select = `w-full rounded px-1.5 py-1 text-[11px] border outline-none disabled:opacity-50 ${
    darkMode ? 'bg-[#252a32] border-white/15 text-[#e2e8f0]' : 'bg-white border-[#d0d5d3] text-[#191e25]'}`;
  const label = 'flex-1 min-w-0 flex flex-col gap-1 text-[10px] font-semibold uppercase tracking-wide opacity-80';
  return (
    <div className={`px-3 py-2 border-b ${darkMode ? 'bg-[#1f232a] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}>
      <div className="flex gap-2">
        <label className={label}>
          Voice
          <select className={select} value={settings.voice} disabled={!cloudVoices} onChange={(e) => onChange({ ...settings, voice: e.target.value })}>
            {VOICES.map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
        <label className={label}>
          Tone
          <select className={select} value={settings.tone} onChange={(e) => onChange({ ...settings, tone: e.target.value as VoiceSettings['tone'] })}>
            {Object.entries(TONES).map(([key, { label: name }]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <label className={label}>
          Speed
          <select className={select} value={settings.speed} onChange={(e) => onChange({ ...settings, speed: Number(e.target.value) })}>
            {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
          </select>
        </label>
      </div>
      {!cloudVoices && <p className="mt-1.5 text-[10px] opacity-70">Gemini speech is off, so your browser speaks in its own voice. Tone changes its pitch.</p>}
    </div>
  );
}
