/** The voices and tones Pico can speak with. The Sandbox menu and the speech server share this list. */

/** Gemini's prebuilt voices. The first is the default. */
export const VOICES = Object.freeze(["Kore", "Puck", "Charon", "Aoede", "Leda", "Orus"]);

/**
 * `style` steers Gemini speech. `pitch` does what it can for the browser's own
 * voice, which has no other notion of tone.
 */
export const TONES = Object.freeze({
  warm: { label: "Warm", style: "Speak warmly and clearly", pitch: 1 },
  calm: { label: "Calm", style: "Speak calmly and unhurriedly, in a low, steady voice", pitch: 0.9 },
  upbeat: { label: "Upbeat", style: "Speak with bright, encouraging energy", pitch: 1.15 },
  precise: { label: "Precise", style: "Speak plainly and precisely, in a neutral voice", pitch: 1 },
});

export const SPEEDS = Object.freeze([0.75, 1, 1.25, 1.5]);
