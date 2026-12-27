import React, { memo } from 'react';
import type { Part } from '../../project/types';
import { Breadboard } from './Breadboard';
import { CustomPartSvg } from './CustomPartSvg';
import { BREADBOARD_SIZES, CUSTOM_PART_SIZES, elementAttrs, UNSUPPORTED_SIZE, WOKWI_MAP } from './partVisuals';
import { partName } from './ComponentPanel';
import { describeValue } from './partProperties';
import { rotatedPartBounds } from './pins';

interface PartViewProps {
  part: Part;
  selected: boolean;
  dx: number;
  dy: number;
  /** While wiring, clicks go to the canvas for pin snapping. */
  passThrough: boolean;
  onFocus: (id: string) => void;
  onClick: (id: string, e: React.MouseEvent) => void;
  onMouseDown: (id: string, e: React.MouseEvent) => void;
  onContextMenu: (id: string, e: React.MouseEvent) => void;
  registerElement: (id: string, el: HTMLElement | null) => void;
}

const SELECT_RING = { fill: 'none', stroke: '#0078d7', strokeWidth: 1.5, strokeDasharray: '4 2', rx: 3 };

function PartViewImpl({ part, selected, dx, dy, passThrough, onFocus, onClick, onMouseDown, onContextMenu, registerElement }: PartViewProps) {
  const groupProps = {
    transform: `translate(${part.x + dx}, ${part.y + dy})`,
    className: 'canvas-part cursor-pointer',
    tabIndex: 0,
    role: 'group',
    'aria-roledescription': 'part',
    'aria-label': `${part.label}, ${partName(part.type)} ${describeValue(part)}`.trimEnd(),
    'data-part-id': part.id,
    style: {
      filter: selected ? 'drop-shadow(0 0 4px rgba(0,120,215,0.6))' : undefined,
      pointerEvents: passThrough ? ('none' as const) : undefined,
    },
    onFocus: () => onFocus(part.id),
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); onClick(part.id, e); },
    onMouseDown: (e: React.MouseEvent) => onMouseDown(part.id, e),
    onContextMenu: (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); onContextMenu(part.id, e); },
  };

  const rot = ((part.rotation % 360) + 360) % 360;
  const bounds = rotatedPartBounds(part);
  const labelY = bounds.y - part.y + bounds.h + 14;
  // Drawn by studio.css only, so that exported SVGs don't include it.
  const focusRing = (
    <rect
      className="part-focus" fill="none" rx={5}
      x={bounds.x - part.x - 7} y={bounds.y - part.y - 7} width={bounds.w + 14} height={bounds.h + 14}
    />
  );

  const wokwi = WOKWI_MAP[part.type];
  if (wokwi) {
    const Tag = wokwi.tag as unknown as React.ElementType;
    const attrs = { ...(wokwi.attrs ?? {}), ...elementAttrs(part.attrs) };
    const rotTransform = rot ? `rotate(${rot} ${wokwi.width / 2} ${wokwi.height / 2})` : undefined;
    return (
      <g {...groupProps}>
        <g transform={rotTransform}>
          <foreignObject width={wokwi.width} height={wokwi.height} style={{ overflow: 'visible' }}>
            <Tag {...attrs} ref={(el: HTMLElement | null) => registerElement(part.id, el)} />
          </foreignObject>
          {selected && <rect x="-3" y="-3" width={wokwi.width + 6} height={wokwi.height + 6} {...SELECT_RING} />}
        </g>
        <text x={wokwi.width / 2} y={labelY} textAnchor="middle" fontSize="10" fill="#555" className="part-label" fontFamily="monospace">{part.label}</text>
        {focusRing}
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
        <text x={bb.width / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#555" className="part-label" fontFamily="monospace">{part.label}</text>
        {focusRing}
      </g>
    );
  }

  const custom = CUSTOM_PART_SIZES[part.type];
  if (custom) {
    const rotTransform = rot ? `rotate(${rot} ${custom.width / 2} ${custom.height / 2})` : undefined;
    return (
      <g {...groupProps}>
        <g transform={rotTransform}>
          <CustomPartSvg type={part.type} attrs={part.attrs} />
          {selected && <rect x="-3" y="-3" width={custom.width + 6} height={custom.height + 6} {...SELECT_RING} />}
        </g>
        <text x={custom.width / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#555" className="part-label" fontFamily="monospace">{part.label}</text>
        {focusRing}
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
      <text x={w / 2} y={labelY} textAnchor="middle" fontSize="9" fill="#555" className="part-label" fontFamily="monospace">{part.label}</text>
      {focusRing}
    </g>
  );
}

export const PartView = memo(PartViewImpl);
