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
        className={`rounded-xl shadow-xl min-w-[228px] border ${dm ? 'bg-[#1f232a] border-white/15' : 'bg-white border-[#e1e3e2]'}`}
        style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
      >
        <div
          className={`flex items-center justify-between px-3 py-2 border-b rounded-t-xl ${dm ? 'bg-[#252a32] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}
        >
          <span className={`text-[11.5px] font-semibold font-mono ${dm ? 'text-[#f1f4f9]' : 'text-[#191e25]'}`}>{part.label} · {part.type}</span>
        </div>
        <div className="px-3 py-3">
          <label className={`text-[11px] mb-1.5 block font-medium ${dm ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>{info.label}</label>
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
              className={`border rounded-md px-2 py-1 text-[12px] w-[92px] font-mono focus:outline-none focus:border-[#c84b14] ${dm ? 'bg-[#252a32] border-white/15 text-[#f1f4f9]' : 'bg-[#fcfcfa] border-[#d0d5d3] text-[#191e25]'}`}
              autoFocus
            />
            <select
              value={unit}
              onChange={(e) => setUnit(Number(e.target.value))}
              onKeyDown={(e) => e.stopPropagation()}
              className={`border rounded-md px-1.5 py-1 text-[12px] focus:outline-none focus:border-[#c84b14] font-mono cursor-pointer ${dm ? 'bg-[#252a32] border-white/15 text-[#f1f4f9]' : 'bg-[#fcfcfa] border-[#d0d5d3] text-[#191e25]'}`}
            >
              {info.units.map((u, i) => <option key={u.symbol} value={i}>{u.symbol}</option>)}
            </select>
          </div>
        </div>
        <div className={`flex justify-end gap-1.5 px-3 py-2 border-t rounded-b-xl ${dm ? 'bg-[#181b20] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}>
          <button
            onClick={onClose}
            className={`text-[11.5px] px-3 py-1 rounded-md border font-medium transition-colors ${dm ? 'border-white/15 bg-[#252a32] hover:bg-white/10 text-[#cbd5e1]' : 'border-[#d0d5d3] bg-white hover:bg-[#eef0ef] text-[#475569]'}`}
          >
            Cancel
          </button>
          <button onClick={apply} className="text-[11.5px] px-3 py-1 rounded-md font-semibold bg-[#c84b14] text-white hover:bg-[#ae3f0f] transition-colors">Apply</button>
        </div>
      </div>
    </div>
  );
}
