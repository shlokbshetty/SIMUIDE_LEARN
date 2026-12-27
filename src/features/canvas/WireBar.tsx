import { Route, Trash2 } from 'lucide-react';
import type { Wire } from '../../project/types';
import { findWireColor, WIRE_COLORS } from './wireColors';

interface WireBarProps {
  wire: Wire;
  darkMode: boolean;
  onColor: (value: string) => void;
  onReset: () => void;
  onDelete: () => void;
}

/** Colours and actions for the selected wire, floating over the bottom of the canvas. */
export function WireBar({ wire, darkMode: dm, onColor, onReset, onDelete }: WireBarProps) {
  const current = findWireColor(wire.color);
  const button = `flex h-7 items-center justify-center gap-1.5 rounded-md px-1.5 text-[11.5px] font-medium whitespace-nowrap ${
    dm ? 'hover:bg-white/10' : 'hover:bg-[#f0f2f1]'
  }`;
  return (
    <div className="absolute bottom-5 inset-x-3 z-20 flex justify-center pointer-events-none">
      <div
        role="toolbar"
        aria-label="Selected wire"
        className={`pointer-events-auto flex flex-wrap items-center justify-center gap-y-1 rounded-xl border px-2 py-1 shadow-lg ${
          dm ? 'bg-[#1f232a] border-white/15 text-[#e2e8f0]' : 'bg-white border-[#d0d5d3] text-[#191e25]'
        }`}
      >
        <div className="flex items-center px-1" role="group" aria-label="Wire colour">
          {WIRE_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={c.name}
              aria-pressed={c === current}
              title={`${c.name} (${c.key})`}
              onClick={() => onColor(c.value)}
              className="flex h-7 w-7 items-center justify-center rounded-md"
            >
              <span
                className={`h-[18px] w-[18px] rounded-full border ${dm ? 'border-white/40' : 'border-black/25'}`}
                style={{ background: c.value, boxShadow: c === current ? `0 0 0 2px ${dm ? '#1f232a' : '#fff'}, 0 0 0 4px ${dm ? '#ff9b68' : '#c4450b'}` : undefined }}
              />
            </button>
          ))}
        </div>
        <div className={`flex items-center border-l px-1 ${dm ? 'border-white/15' : 'border-[#e1e3e2]'}`}>
          {wire.bends && (
            <button type="button" onClick={onReset} title="Remove all bends" className={button}>
              <Route size={15} /> Reset to auto-route
            </button>
          )}
          <button type="button" aria-label="Delete wire" title="Delete wire (Del)" onClick={onDelete} className={`${button} w-7`}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
