import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CIRCUIT_TEMPLATES, EXAMPLE_SKETCHES, type CircuitTemplate, type ExampleSketch } from '../../project/examples';

interface DialogProps {
  title: string;
  onClose: () => void;
  darkMode: boolean;
  children: ReactNode;
}

export function Dialog({ title, onClose, darkMode, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // The browser keeps focus inside. Closing before the element goes away returns focus to where it was.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      // Escape
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      // The backdrop: everything inside the dialog is a child of it.
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`m-auto p-0 backdrop:bg-black/50 w-[480px] max-w-[92vw] rounded-xl shadow-2xl border ${darkMode ? 'bg-[#1f232a] border-white/10 text-[#f1f4f9]' : 'bg-white border-[#e1e3e2] text-[#191e25]'}`}
    >
      <div className={`flex items-center justify-between px-4 py-3 border-b text-[13.5px] font-bold ${darkMode ? 'border-white/10' : 'border-[#e1e3e2]'}`} style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>
        {title}
        <button autoFocus onClick={onClose} title="Close" className="px-1.5 text-[16px] leading-none opacity-70 hover:opacity-100">×</button>
      </div>
      <div className="p-4 text-[12.5px] leading-relaxed">{children}</div>
    </dialog>
  );
}

export function ExamplesDialog({
  onPick,
  onPickTemplate,
  onClose,
  darkMode,
}: {
  onPick: (example: ExampleSketch) => void;
  onPickTemplate?: (template: CircuitTemplate) => void;
  onClose: () => void;
  darkMode: boolean;
}) {
  const [tab, setTab] = useState<'templates' | 'sketches'>(onPickTemplate ? 'templates' : 'sketches');
  const itemClass = `block w-full text-left px-3 py-2 rounded-lg border transition-colors ${darkMode ? 'border-white/10 bg-[#252a32] hover:border-[#f65b17]' : 'border-[#e1e3e2] bg-[#fcfcfa] hover:border-[#c84b14] hover:bg-[#fff1ea]/40'}`;
  const tabBtn = (active: boolean) =>
    `px-3 py-1.5 rounded-md text-[12px] font-semibold transition-colors ${
      active
        ? 'bg-[#c84b14] text-white'
        : darkMode ? 'text-[#94a3b8] hover:bg-white/10' : 'text-[#64748b] hover:bg-[#eef0ef]'
    }`;

  return (
    <Dialog title="Templates & examples" onClose={onClose} darkMode={darkMode}>
      {onPickTemplate && (
        <div className="flex gap-1.5 mb-3">
          <button type="button" aria-pressed={tab === 'templates'} className={tabBtn(tab === 'templates')} onClick={() => setTab('templates')}>
            Circuit Templates
          </button>
          <button type="button" aria-pressed={tab === 'sketches'} className={tabBtn(tab === 'sketches')} onClick={() => setTab('sketches')}>
            Code-Only Sketches
          </button>
        </div>
      )}
      <div className="flex flex-col gap-1.5 max-h-[60vh] overflow-y-auto">
        {tab === 'templates' && onPickTemplate ? (
          CIRCUIT_TEMPLATES.map((tpl) => (
            <button key={tpl.name} onClick={() => onPickTemplate(tpl)} className={itemClass}>
              <span className="font-semibold text-[13px]">{tpl.name}</span>
              <span className="block text-[11.5px] opacity-70">{tpl.description}</span>
            </button>
          ))
        ) : (
          EXAMPLE_SKETCHES.map((ex) => (
            <button key={ex.name} onClick={() => onPick(ex)} className={itemClass}>
              <span className="font-semibold text-[13px]">{ex.name}</span>
              <span className="block text-[11.5px] opacity-70">{ex.description}</span>
            </button>
          ))
        )}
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
