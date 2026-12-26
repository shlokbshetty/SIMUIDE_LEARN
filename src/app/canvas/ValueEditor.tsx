import { useState } from 'react';
import type { Part } from '../../project/types';

interface EditableAttr {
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

interface ValueEditorProps {
  part: Part;
  x: number;
  y: number;
  onApply: (attrs: Record<string, string>, summary: string) => void;
  onClose: () => void;
}

export function ValueEditor({ part, x, y, onApply, onClose }: ValueEditorProps) {
  const info = EDITABLE_ATTRS[part.type];
  const [value, setValue] = useState(part.attrs[info?.attr ?? ''] ?? info?.defaultValue ?? '');
  const [unit, setUnit] = useState(0);
  if (!info) return null;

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
      <div className="bg-[#f8f8f8] border border-[#c0c0c0] rounded-lg shadow-xl min-w-[220px]" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#e8e8ea] to-[#dcdcde] border-b border-[#d0d0d0] rounded-t-lg">
          <span className="text-[11px] font-semibold text-[#333]">{part.label} — {part.type}</span>
        </div>
        <div className="px-3 py-3">
          <label className="text-[11px] text-[#666] mb-1.5 block font-medium">{info.label}</label>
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
              className="border border-[#c0c0c0] rounded px-2 py-1 text-[12px] w-[90px] bg-white focus:outline-none focus:border-[#0078d7] focus:ring-1 focus:ring-[#0078d7]/30"
              autoFocus
            />
            <select
              value={unit}
              onChange={(e) => setUnit(Number(e.target.value))}
              onKeyDown={(e) => e.stopPropagation()}
              className="border border-[#c0c0c0] rounded px-1.5 py-1 text-[12px] bg-white focus:outline-none focus:border-[#0078d7] font-mono cursor-pointer"
            >
              {info.units.map((u, i) => <option key={u.symbol} value={i}>{u.symbol}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-1.5 px-3 py-2 border-t border-[#e0e0e0] bg-[#f0f0f0] rounded-b-lg">
          <button onClick={onClose} className="text-[11px] px-3 py-1 rounded border border-[#c0c0c0] bg-white hover:bg-[#f0f0f0] text-[#555] transition-colors">Cancel</button>
          <button onClick={apply} className="text-[11px] px-3 py-1 rounded bg-[#0078d7] text-white hover:bg-[#006abc] transition-colors">Apply</button>
        </div>
      </div>
    </div>
  );
}
