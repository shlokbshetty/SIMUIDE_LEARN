/** How loud the microphone is, so a student can see that Pico can hear them. */

export interface MicMeterOptions {
  /** 0 (silence) to 1 (loud), about 60 times a second. */
  onLevel: (level: number) => void;
  onError?: (message: string) => void;
  getUserMedia?: (constraints: MediaStreamConstraints) => Promise<MediaStream>;
  createContext?: () => AudioContext;
  requestFrame?: (callback: () => void) => number;
  cancelFrame?: (id: number) => void;
}

/** Quietest and loudest speech worth showing, in decibels. */
const QUIET_DB = -55;
const LOUD_DB = -12;

/** Loudness of one buffer of samples centred on 128, on a scale that matches how loud it sounds. */
export function levelOf(samples: Uint8Array): number {
  let sum = 0;
  for (const s of samples) sum += ((s - 128) / 128) ** 2;
  const db = 10 * Math.log10(sum / samples.length || 1e-9);
  return Math.min(1, Math.max(0, (db - QUIET_DB) / (LOUD_DB - QUIET_DB)));
}

/** Phones let only one listener use the microphone, and speech recognition needs it more. */
export const micMeterSupported = () =>
  Boolean(navigator.mediaDevices?.getUserMedia) && typeof AudioContext !== 'undefined' && !/Android|iPhone|iPad/i.test(navigator.userAgent);

/** Start listening to the level. The returned function stops it and releases the microphone. */
export function startMicMeter({
  onLevel, onError,
  getUserMedia = (c) => navigator.mediaDevices.getUserMedia(c),
  createContext = () => new AudioContext(),
  requestFrame = (callback) => requestAnimationFrame(callback),
  cancelFrame = (id) => cancelAnimationFrame(id),
}: MicMeterOptions): () => void {
  let stopped = false;
  let stream: MediaStream | null = null;
  let context: AudioContext | null = null;
  let frame = 0;

  const release = () => {
    cancelFrame(frame);
    stream?.getTracks().forEach((track) => track.stop());
    void context?.close();
    stream = null;
    context = null;
  };

  getUserMedia({ audio: true }).then((opened) => {
    stream = opened;
    // Stopped while the browser was still asking for permission.
    if (stopped) { release(); return; }
    context = createContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    context.createMediaStreamSource(opened).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const read = () => {
      if (stopped) return;
      analyser.getByteTimeDomainData(samples);
      onLevel(levelOf(samples));
      frame = requestFrame(read);
    };
    read();
  }).catch(() => {
    release();
    if (!stopped) onError?.('The microphone level is unavailable. Check microphone access.');
  });

  return () => {
    if (stopped) return;
    stopped = true;
    release();
    onLevel(0);
  };
}
