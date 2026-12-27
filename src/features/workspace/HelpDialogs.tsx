import { useEffect, useRef, type ReactNode } from 'react';
import { EXAMPLE_SKETCHES, type ExampleSketch } from '../../project/examples';

interface DialogProps {
  title: string;
  onClose: () => void;
  darkMode: boolean;
  children: ReactNode;
}

function Dialog({ title, onClose, darkMode, children }: DialogProps) {
  // Kept in a ref so the listener stays put: other Escape handlers can re-render the app before this one runs.
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`w-[440px] max-w-[90vw] rounded-xl shadow-2xl border ${darkMode ? 'bg-[#1f232a] border-white/10 text-[#f1f4f9]' : 'bg-white border-[#e1e3e2] text-[#191e25]'}`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b text-[13.5px] font-bold ${darkMode ? 'border-white/10' : 'border-[#e1e3e2]'}`} style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>
          {title}
          <button autoFocus onClick={onClose} title="Close" className="px-1.5 text-[16px] leading-none opacity-60 hover:opacity-100">×</button>
        </div>
        <div className="p-4 text-[12.5px] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function ExamplesDialog({ onPick, onClose, darkMode }: { onPick: (example: ExampleSketch) => void; onClose: () => void; darkMode: boolean }) {
  return (
    <Dialog title="Starter circuit templates" onClose={onClose} darkMode={darkMode}>
      <div className="flex flex-col gap-1.5">
        {EXAMPLE_SKETCHES.map((ex) => (
          <button
            key={ex.name}
            onClick={() => onPick(ex)}
            className={`block w-full text-left px-3 py-2 rounded-lg border transition-colors ${darkMode ? 'border-white/10 bg-[#252a32] hover:border-[#f65b17]' : 'border-[#e1e3e2] bg-[#fcfcfa] hover:border-[#c84b14] hover:bg-[#fff1ea]/40'}`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[13px]">{ex.name}</span>
              {ex.parts?.length ? <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#c84b14]/15 text-[#c84b14]">Pre-wired</span> : null}
            </span>
            <span className="block text-[11.5px] opacity-70">{ex.description}</span>
          </button>
        ))}
      </div>
    </Dialog>
  );
}

export function AboutDialog({ onClose, darkMode }: { onClose: () => void; darkMode: boolean }) {
  return (
    <Dialog title="About SimuIDE" onClose={onClose} darkMode={darkMode}>
      <p>An Arduino workspace in the browser: wire parts to an Arduino Uno, write the sketch, then build it and run it in a simulated ATmega328P.</p>
      <p className="mt-3 opacity-70">Built with avr8js, Wokwi Elements and the Monaco editor.</p>
    </Dialog>
  );
}
