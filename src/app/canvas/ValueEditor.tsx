import { useState } from 'react';
import type { Part } from '../../project/types';
import { parseOhms } from '../../sim/parts';

export interface EditableAttr {
  attr: string;
  label: string;
  units: { symbol: string; multiplier: number }[];
  defaultValue: string;
}

/** Parts whose value can be changed with a right-click. */
export const EDITABLE_ATTRS: Record<string, EditableAttr> = {
  resistor: {
    attr: 'value', label: 'Resistance', defaultValue: '220',
    units: [{ symbol: 'Ω', multiplier: 1 }, { symbol: 'kΩ', multiplier: 1000 }, { symbol: 'MΩ', multiplier: 1e6 }],
  },
  potentiometer: {
    attr: 'resistance', label: 'Resistance', defaultValue: '10000',
    units: [{ symbol: 'Ω', multiplier: 1 }, { symbol: 'kΩ', multiplier: 1000 }, { symbol: 'MΩ', multiplier: 1e6 }],
  },
};

/** Pick the largest unit where the resistance value is at least 1. */
export function splitValueUnit(
  raw: string | undefined,
  units: EditableAttr['units'],
  fallback: number
): { value: string; unit: number } {
  const ohms = parseOhms(raw, fallback);
  let unit = 0;
  for (let i = units.length - 1; i >= 0; i--) {
    if (ohms >= units[i].multiplier) {
      unit = i;
      break;
    }
  }
  const scaled = ohms / (units[unit]?.multiplier ?? 1);
  return { value: String(Number(scaled.toPrecision(6))), unit };
}

interface ValueEditorProps {
  part: Part;
  x: number;
  y: number;
  darkMode?: boolean;
  onApply: (attrs: Record<string, string>, summary: string) => void;
  onClose: () => void;
}

export function ValueEditor({ part, x, y, darkMode = false, onApply, onClose }: ValueEditorProps) {
  const info = EDITABLE_ATTRS[part.type];
  const initial = info
    ? splitValueUnit(part.attrs[info.attr], info.units, parseFloat(info.defaultValue))
    : { value: '', unit: 0 };
  const [value, setValue] = useState(initial.value);
  const [unit, setUnit] = useState(initial.unit);
  if (!info) return null;

  const dm = darkMode;
  const apply = () => {
    const u = info.units[unit] ?? info.units[0];
    const n = parseFloat(value);
    if (!Number.isFinite(n) || n <= 0) {
      onClose();
      return;
    }
    onApply({ [info.attr]: String(n * u.multiplier) }, `${part.label}: ${info.label} = ${value} ${u.symbol}`);
  };

  return (
    <div className="absolute z-50" style={{ left: x, top: y }} onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
      <div
        className={`rounded-lg shadow-xl min-w-[220px] border ${dm ? 'bg-[#252526] border-[#444]' : 'bg-[#f8f8f8] border-[#c0c0c0]'}`}
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <div
          className={`flex items-center justify-between px-3 py-2 border-b rounded-t-lg ${dm ? 'bg-[#2d2d30] border-[#444]' : 'bg-gradient-to-b from-[#e8e8ea] to-[#dcdcde] border-[#d0d0d0]'}`}
        >
          <span className={`text-[11px] font-semibold ${dm ? 'text-[#ccc]' : 'text-[#333]'}`}>{part.label} — {part.type}</span>
        </div>
        <div className="px-3 py-3">
          <label className={`text-[11px] mb-1.5 block font-medium ${dm ? 'text-[#999]' : 'text-[#666]'}`}>{info.label}</label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') apply();
                if (e.key === 'Escape') onClose();
                e.stopPropagation();
              }}
              className={`border rounded px-2 py-1 text-[12px] w-[90px] focus:outline-none focus:border-[#0078d7] focus:ring-1 focus:ring-[#0078d7]/30 ${dm ? 'bg-[#3c3c3c] border-[#555] text-[#eee]' : 'bg-white border-[#c0c0c0] text-[#1a1a1a]'}`}
              autoFocus
            />
            <select
              value={unit}
              onChange={(e) => setUnit(Number(e.target.value))}
              onKeyDown={(e) => e.stopPropagation()}
              className={`border rounded px-1.5 py-1 text-[12px] focus:outline-none focus:border-[#0078d7] font-mono cursor-pointer ${dm ? 'bg-[#3c3c3c] border-[#555] text-[#eee]' : 'bg-white border-[#c0c0c0] text-[#1a1a1a]'}`}
            >
              {info.units.map((u, i) => <option key={u.symbol} value={i}>{u.symbol}</option>)}
            </select>
          </div>
        </div>
        <div className={`flex justify-end gap-1.5 px-3 py-2 border-t rounded-b-lg ${dm ? 'bg-[#1e1e1e] border-[#444]' : 'bg-[#f0f0f0] border-[#e0e0e0]'}`}>
          <button
            onClick={onClose}
            className={`text-[11px] px-3 py-1 rounded border transition-colors ${dm ? 'border-[#555] bg-[#3c3c3c] hover:bg-[#4a4a4a] text-[#ccc]' : 'border-[#c0c0c0] bg-white hover:bg-[#f0f0f0] text-[#555]'}`}
          >
            Cancel
          </button>
          <button onClick={apply} className="text-[11px] px-3 py-1 rounded bg-[#0078d7] text-white hover:bg-[#006abc] transition-colors">Apply</button>
        </div>
      </div>
    </div>
  );
}
