import { describe, expect, it } from 'vitest';
import { applyFemaleVoice, pickBestFemaleVoice } from './voicePicker';

describe('voicePicker', () => {
  it('prefers natural female voices over legacy or male voices', () => {
    const voices = [
      { name: 'Microsoft David - English (United States)', lang: 'en-US', localService: true },
      { name: 'Microsoft Zira - English (United States)', lang: 'en-US', localService: true },
      { name: 'Microsoft Ava Online (Natural) - English (United States)', lang: 'en-US', localService: false },
      { name: 'Google UK English Female', lang: 'en-GB', localService: false },
      { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', localService: false },
    ];
    expect(pickBestFemaleVoice(voices)?.name).toContain('Aria Online');
  });

  it('falls back to Google UK English Female then Zira, avoiding David', () => {
    const chromeVoices = [
      { name: 'Microsoft David - English (United States)', lang: 'en-US' },
      { name: 'Google UK English Male', lang: 'en-GB' },
      { name: 'Google UK English Female', lang: 'en-GB' },
    ];
    expect(pickBestFemaleVoice(chromeVoices)?.name).toBe('Google UK English Female');

    const localOnly = [
      { name: 'Microsoft David - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
    ];
    const utt = { lang: 'en-US', rate: 1, pitch: 1 };
    const chosen = applyFemaleVoice(utt, { getVoices: () => localOnly });
    expect(chosen?.name).toContain('Zira');
    expect(utt.pitch).toBe(1.04);
  });
});
