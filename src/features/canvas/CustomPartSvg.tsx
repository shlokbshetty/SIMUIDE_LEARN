interface CustomPartSvgProps {
  type: string;
  attrs: Record<string, string>;
}

/** SVG visuals for simulated parts that do not ship a Wokwi web component. */
export function CustomPartSvg({ type, attrs }: CustomPartSvgProps) {
  if (type === 'battery') {
    const volts = attrs.voltage || '9';
    return (
      <g>
        <line x1="24" y1="0" x2="24" y2="12" stroke="#b91c1c" strokeWidth="2.5" />
        <line x1="48" y1="0" x2="48" y2="12" stroke="#1f2937" strokeWidth="2.5" />
        <rect x="16" y="10" width="16" height="6" rx="1.5" fill="#94a3b8" stroke="#475569" strokeWidth="1" />
        <rect x="40" y="10" width="16" height="6" rx="1.5" fill="#64748b" stroke="#334155" strokeWidth="1" />
        <rect x="8" y="16" width="56" height="76" rx="5" fill="#1f2937" stroke="#111827" strokeWidth="1.5" />
        <rect x="8" y="16" width="56" height="22" rx="4" fill="#c84b14" />
        <text x="24" y="31" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">+</text>
        <text x="48" y="31" textAnchor="middle" fontSize="12" fontWeight="700" fill="#e2e8f0">−</text>
        <text x="36" y="64" textAnchor="middle" fontSize="18" fontWeight="700" fill="#f8fafc" fontFamily="monospace">{volts}V</text>
        <text x="36" y="79" textAnchor="middle" fontSize="7.5" fill="#cbd5e1" fontFamily="monospace">BATTERY</text>
        <circle cx="24" cy="0" r="2.5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.8" />
        <circle cx="48" cy="0" r="2.5" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
      </g>
    );
  }

  if (type === 'capacitor') {
    const label = attrs.value || '100 nF';
    return (
      <g>
        <line x1="0" y1="24" x2="26" y2="24" stroke="#64748b" strokeWidth="2.2" />
        <line x1="38" y1="24" x2="64" y2="24" stroke="#64748b" strokeWidth="2.2" />
        <rect x="16" y="6" width="32" height="36" rx="6" fill="#2563eb" fillOpacity="0.14" stroke="#1d4ed8" strokeWidth="1.2" />
        <line x1="26" y1="10" x2="26" y2="38" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
        <line x1="38" y1="10" x2="38" y2="38" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
        <text x="32" y="45" textAnchor="middle" fontSize="6.5" fill="#1e3a8a" fontFamily="monospace">{label}</text>
        <circle cx="0" cy="24" r="2.5" fill="#94a3b8" stroke="#334155" strokeWidth="0.8" />
        <circle cx="64" cy="24" r="2.5" fill="#94a3b8" stroke="#334155" strokeWidth="0.8" />
      </g>
    );
  }

  if (type === 'relay') {
    return (
      <g>
        <rect x="8" y="4" width="96" height="68" rx="4" fill="#1e3a5f" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="20" y="12" width="72" height="52" rx="3" fill="#2563eb" stroke="#1e40af" strokeWidth="1" />
        <text x="56" y="34" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc" fontFamily="monospace">5V RELAY</text>
        <text x="56" y="47" textAnchor="middle" fontSize="7" fill="#bfdbfe" fontFamily="monospace">SPDT</text>
        {[
          { y: 18, label: 'VCC', x1: 0, x2: 8, tx: 11, anchor: 'start' as const, color: '#ef4444' },
          { y: 38, label: 'GND', x1: 0, x2: 8, tx: 11, anchor: 'start' as const, color: '#334155' },
          { y: 58, label: 'IN', x1: 0, x2: 8, tx: 11, anchor: 'start' as const, color: '#f59e0b' },
          { y: 18, label: 'NO', x1: 104, x2: 112, tx: 101, anchor: 'end' as const, color: '#22c55e' },
          { y: 38, label: 'COM', x1: 104, x2: 112, tx: 101, anchor: 'end' as const, color: '#e2e8f0' },
          { y: 58, label: 'NC', x1: 104, x2: 112, tx: 101, anchor: 'end' as const, color: '#94a3b8' },
        ].map((pin) => (
          <g key={pin.label}>
            <line x1={pin.x1} y1={pin.y} x2={pin.x2} y2={pin.y} stroke="#94a3b8" strokeWidth="2" />
            <circle cx={pin.x1 === 0 ? 0 : 112} cy={pin.y} r="2.5" fill={pin.color} stroke="#0f172a" strokeWidth="0.7" />
            <text x={pin.tx} y={pin.y + 2.5} textAnchor={pin.anchor} fontSize="6" fontWeight="600" fill="#f1f5f9" fontFamily="monospace">
              {pin.label}
            </text>
          </g>
        ))}
      </g>
    );
  }

  return null;
}
