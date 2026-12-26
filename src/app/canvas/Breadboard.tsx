import React from 'react';
import { BB_GAP, BB_MARGIN_X, BB_PITCH, BB_ROWS_BOTTOM, BB_ROWS_TOP, breadboardGeometry } from './pins';

export function Breadboard({ cols, w, h, label, selected }: { cols: number; w: number; h: number; label: string; selected: boolean }) {
  const g = breadboardGeometry();
  const railEnd = BB_MARGIN_X + (cols - 1) * BB_PITCH + 4;
  const rails: [number, string][] = [
    [g.topPowerPlusY, '#d44'], [g.topPowerMinusY, '#44d'], [g.bottomPowerPlusY, '#d44'], [g.bottomPowerMinusY, '#44d'],
  ];
  return (
    <>
      <rect x="0" y="0" width={w} height={h} fill="transparent" />
      <rect x="0" y="0" width={w} height={h} rx="3" fill="#e8dcc8" stroke="#c4a97d" strokeWidth="1.2" />
      <rect x="4" y={g.channelY - 2} width={w - 8} height={BB_GAP + 4} rx="1" fill="#d5c7a8" />
      <line x1="4" y1={g.channelY - 2} x2={w - 4} y2={g.channelY - 2} stroke="#c0ad88" strokeWidth="0.5" />
      <line x1="4" y1={g.channelY + BB_GAP + 2} x2={w - 4} y2={g.channelY + BB_GAP + 2} stroke="#c0ad88" strokeWidth="0.5" />
      {rails.map(([y, color]) => (
        <line key={y} x1={BB_MARGIN_X - 4} y1={y} x2={railEnd} y2={y} stroke={color} strokeWidth="0.6" opacity="0.5" />
      ))}
      <text x="4" y={g.topPowerPlusY + 3} fontSize="5" fill="#c44" fontWeight="bold">+</text>
      <text x="4" y={g.topPowerMinusY + 3} fontSize="5" fill="#44c" fontWeight="bold">–</text>
      <text x="4" y={g.bottomPowerPlusY + 3} fontSize="5" fill="#c44" fontWeight="bold">+</text>
      <text x="4" y={g.bottomPowerMinusY + 3} fontSize="5" fill="#44c" fontWeight="bold">–</text>
      {Array.from({ length: cols }).map((_, c) => {
        const x = BB_MARGIN_X + c * BB_PITCH;
        return (
          <React.Fragment key={c}>
            {rails.map(([y]) => <circle key={y} cx={x} cy={y} r="1.3" fill="#888" />)}
            {BB_ROWS_TOP.map((r, i) => <circle key={r} cx={x} cy={g.mainStartY + i * BB_PITCH} r="1.3" fill="#888" />)}
            {BB_ROWS_BOTTOM.map((r, i) => <circle key={r} cx={x} cy={g.bottomStartY + i * BB_PITCH} r="1.3" fill="#888" />)}
          </React.Fragment>
        );
      })}
      {BB_ROWS_TOP.map((lbl, i) => (
        <text key={lbl} x={BB_MARGIN_X - 7} y={g.mainStartY + i * BB_PITCH + 2.5} fontSize="4" fill="#aaa" textAnchor="middle">{lbl}</text>
      ))}
      {BB_ROWS_BOTTOM.map((lbl, i) => (
        <text key={lbl} x={BB_MARGIN_X - 7} y={g.bottomStartY + i * BB_PITCH + 2.5} fontSize="4" fill="#aaa" textAnchor="middle">{lbl}</text>
      ))}
      {Array.from({ length: Math.floor(cols / 5) }).map((_, idx) => {
        const c = (idx + 1) * 5 - 1;
        return <text key={c} x={BB_MARGIN_X + c * BB_PITCH} y={g.mainStartY - 4} fontSize="4" fill="#aaa" textAnchor="middle">{c + 1}</text>;
      })}
      <text x={w / 2} y={h + 12} textAnchor="middle" fontSize="9" fill="#555" fontFamily="monospace">{label}</text>
      {selected && <rect x="-3" y="-3" width={w + 6} height={h + 6} fill="none" stroke="#0078d7" strokeWidth="1.5" strokeDasharray="4 2" rx="3" />}
    </>
  );
}
