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
        className={`w-[420px] max-w-[90vw] rounded-lg shadow-2xl border ${darkMode ? 'bg-[#252526] border-[#444] text-[#ddd]' : 'bg-white border-[#c0c0c0] text-[#222]'}`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b text-[13px] font-semibold ${darkMode ? 'border-[#444]' : 'border-[#e0e0e0]'}`}>
          {title}
          <button autoFocus onClick={onClose} title="Close" className="px-1 text-[16px] leading-none opacity-60 hover:opacity-100">×</button>
        </div>
        <div className="p-4 text-[12px] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function ExamplesDialog({ onPick, onClose, darkMode }: { onPick: (example: ExampleSketch) => void; onClose: () => void; darkMode: boolean }) {
  return (
    <Dialog title="Example sketches" onClose={onClose} darkMode={darkMode}>
      {EXAMPLE_SKETCHES.map((ex) => (
        <button
          key={ex.name}
          onClick={() => onPick(ex)}
          className={`block w-full text-left px-3 py-2 rounded ${darkMode ? 'hover:bg-[#3c3c3c]' : 'hover:bg-[#e8ecf0]'}`}
        >
          <span className="font-medium">{ex.name}</span>
          <span className="block opacity-70">{ex.description}</span>
        </button>
      ))}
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
