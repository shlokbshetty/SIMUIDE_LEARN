import React, { memo } from 'react';
import type { Part } from '../../project/types';
import { Breadboard } from './Breadboard';
import { BREADBOARD_SIZES, UNSUPPORTED_SIZE, WOKWI_MAP } from './partVisuals';
import { rotatedPartBounds } from './pins';

interface PartViewProps {
  part: Part;
  selected: boolean;
  dx: number;
  dy: number;
  /** While wiring, clicks go to the canvas for pin snapping. */
  passThrough: boolean;
  onClick: (id: string, e: React.MouseEvent) => void;
  onMouseDown: (id: string, e: React.MouseEvent) => void;
  onContextMenu: (id: string, e: React.MouseEvent) => void;
  registerElement: (id: string, el: HTMLElement | null) => void;
}

const SELECT_RING = { fill: 'none', stroke: '#0078d7', strokeWidth: 1.5, strokeDasharray: '4 2', rx: 3 };

function PartViewImpl({ part, selected, dx, dy, passThrough, onClick, onMouseDown, onContextMenu, registerElement }: PartViewProps) {
  const groupProps = {
    transform: `translate(${part.x + dx}, ${part.y + dy})`,
    className: 'cursor-pointer',
    style: {
      filter: selected ? 'drop-shadow(0 0 4px rgba(0,120,215,0.6))' : undefined,
      pointerEvents: passThrough ? ('none' as const) : undefined,
    },
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); onClick(part.id, e); },
    onMouseDown: (e: React.MouseEvent) => onMouseDown(part.id, e),
    onContextMenu: (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); onContextMenu(part.id, e); },
  };

  const rot = ((part.rotation % 360) + 360) % 360;
  const bounds = rotatedPartBounds(part);
  const labelY = bounds.y - part.y + bounds.h + 14;

  const wokwi = WOKWI_MAP[part.type];
  if (wokwi) {
    const Tag = wokwi.tag as unknown as React.ElementType;
    const attrs = { ...(wokwi.attrs ?? {}), ...part.attrs };
    const rotTransform = rot ? `rotate(${rot} ${wokwi.width / 2} ${wokwi.height / 2})` : undefined;
    return (
      <g {...groupProps}>
        <g transform={rotTransform}>
          <foreignObject width={wokwi.width} height={wokwi.height} style={{ overflow: 'visible' }}>
            <Tag {...attrs} ref={(el: HTMLElement | null) => registerElement(part.id, el)} />
          </foreignObject>
          {selected && <rect x="-3" y="-3" width={wokwi.width + 6} height={wokwi.height + 6} {...SELECT_RING} />}
        </g>
        <text x={wokwi.width / 2} y={labelY} textAnchor="middle" fontSize="10" fill="#555" fontFamily="monospace">{part.label}</text>
      </g>
    );
  }

  const bb = BREADBOARD_SIZES[part.type];
  if (bb) {
    const rotTransform = rot ? `rotate(${rot} ${bb.width / 2} ${bb.height / 2})` : undefined;
    return (
      <g {...groupProps}>
        <g transform={rotTransform}>
          <Breadboard cols={bb.cols} w={bb.width} h={bb.height} selected={selected} />
        </g>
        <text x={bb.width / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#555" fontFamily="monospace">{part.label}</text>
      </g>
    );
  }

  if (part.type === 'capacitor') {
    const w = 48;
    const h = 64;
    const rotTransform = rot ? `rotate(${rot} ${w / 2} ${h / 2})` : undefined;
    const capVal = part.attrs?.capacitance || part.attrs?.value || '100 nF';
    return (
      <g {...groupProps}>
        <g transform={rotTransform}>
          <line x1="16" y1="36" x2="16" y2="58" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="32" y1="36" x2="32" y2="58" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="24" cy="22" rx="16" ry="18" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
          <text x="24" y="25" textAnchor="middle" fontSize="8" fontWeight="600" fill="#fef3c7" fontFamily="monospace">{capVal}</text>
          {selected && <rect x="-3" y="-3" width={w + 6} height={h + 6} {...SELECT_RING} />}
        </g>
        <text x={w / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#555" fontFamily="monospace">{part.label}</text>
      </g>
    );
  }

  if (part.type === 'battery') {
    const w = 76;
    const h = 112;
    const rotTransform = rot ? `rotate(${rot} ${w / 2} ${h / 2})` : undefined;
    return (
      <g {...groupProps}>
        <g transform={rotTransform}>
          <rect x="18" y="6" width="12" height="10" rx="2" fill="#d1d5db" stroke="#6b7280" strokeWidth="1" />
          <rect x="46" y="6" width="12" height="10" rx="2" fill="#d1d5db" stroke="#6b7280" strokeWidth="1" />
          <rect x="6" y="16" width="64" height="90" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="6" y="16" width="64" height="28" rx="4" fill="#b45309" />
          <text x="24" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">+</text>
          <text x="52" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">−</text>
          <text x="38" y="70" textAnchor="middle" fontSize="13" fontWeight="700" fill="#f8fafc" fontFamily="monospace">9V</text>
          <text x="38" y="86" textAnchor="middle" fontSize="8" fill="#94a3b8" fontFamily="monospace">DC</text>
          {selected && <rect x="-3" y="-3" width={w + 6} height={h + 6} {...SELECT_RING} />}
        </g>
        <text x={w / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#555" fontFamily="monospace">{part.label}</text>
      </g>
    );
  }

  // A part type this version can't draw or simulate (kept so re-saving loses nothing).
  const { width: w, height: h } = UNSUPPORTED_SIZE;
  const rotTransform = rot ? `rotate(${rot} ${w / 2} ${h / 2})` : undefined;
  return (
    <g {...groupProps}>
      <title>{`${part.type} is not supported yet and is left out of the simulation`}</title>
      <g transform={rotTransform}>
        <rect x="0" y="0" width={w} height={h} fill="#e5e5e5" stroke="#9e9e9e" strokeWidth="1.2" strokeDasharray="4 3" rx="4" />
        <text x={w / 2} y={20} textAnchor="middle" fontSize="9" fill="#616161">{part.type}</text>
        <text x={w / 2} y={34} textAnchor="middle" fontSize="8" fill="#9e9e9e">not supported yet</text>
        {selected && <rect x="-3" y="-3" width={w + 6} height={h + 6} {...SELECT_RING} />}
      </g>
      <text x={w / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#555" fontFamily="monospace">{part.label}</text>
    </g>
  );
}

export const PartView = memo(PartViewImpl);
