import React, { memo } from 'react';
import type { Part } from '../../project/types';
import { Breadboard } from './Breadboard';
import { CustomPartSvg } from './CustomPartSvg';
import {
  BREADBOARD_SIZES, CUSTOM_PART_SIZES, drawnSize, elementAttrs, isDrawable, partSize, UNSUPPORTED_SIZE, WOKWI_MAP,
} from './partVisuals';
import { partName } from './ComponentPanel';
import { describeValue } from './partProperties';
import { drawnPartBounds } from './pins';

interface PartViewProps {
  part: Part;
  selected: boolean;
  dx: number;
  dy: number;
  /** While wiring or probing, clicks go to the canvas for pin snapping; while placing, a part can go on top of this one. */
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

  const drawing = drawingOf(part, registerElement);
  // Parts turn around the center of their nominal size, which can differ from what is drawn.
  const rot = ((part.rotation % 360) + 360) % 360;
  const pivot = partSize(part.type), drawn = drawnSize(part.type);
  const bounds = drawnPartBounds(part);
  const left = bounds.x - part.x, top = bounds.y - part.y;
  return (
    <g {...groupProps}>
      {!isDrawable(part.type) && <title>{`${part.type} is not supported yet and is left out of the simulation`}</title>}
      <g transform={rot ? `rotate(${rot} ${pivot.width / 2} ${pivot.height / 2})` : undefined}>
        {drawing}
        {selected && <rect data-editing x="-3" y="-3" width={drawn.width + 6} height={drawn.height + 6} {...SELECT_RING} />}
      </g>
      <text x={left + bounds.w / 2} y={top + bounds.h + 14} textAnchor="middle" fontSize={part.type in WOKWI_MAP ? 10 : 9} fill="#555" className="part-label" fontFamily="monospace">{part.label}</text>
      {/* Drawn by studio.css only. */}
      <rect data-editing className="part-focus" fill="none" rx={5} x={left - 7} y={top - 7} width={bounds.w + 14} height={bounds.h + 14} />
    </g>
  );
}

/** The part itself, unrotated, from its top-left corner. */
function drawingOf(part: Part, registerElement: PartViewProps['registerElement']) {
  const wokwi = WOKWI_MAP[part.type];
  if (wokwi) {
    const Tag = wokwi.tag as unknown as React.ElementType;
    return (
      <foreignObject width={wokwi.width} height={wokwi.height} style={{ overflow: 'visible' }}>
        <Tag {...(wokwi.attrs ?? {})} {...elementAttrs(part.attrs)} ref={(el: HTMLElement | null) => registerElement(part.id, el)} />
      </foreignObject>
    );
  }
  const bb = BREADBOARD_SIZES[part.type];
  if (bb) return <Breadboard cols={bb.cols} w={bb.width} h={bb.height} />;
  if (part.type in CUSTOM_PART_SIZES) return <CustomPartSvg type={part.type} attrs={part.attrs} />;

  // A part type this version can't draw or simulate (kept so re-saving loses nothing).
  const { width: w, height: h } = UNSUPPORTED_SIZE;
  return (
    <>
      <rect x="0" y="0" width={w} height={h} fill="#e5e5e5" stroke="#9e9e9e" strokeWidth="1.2" strokeDasharray="4 3" rx="4" />
      <text x={w / 2} y={20} textAnchor="middle" fontSize="9" fill="#616161">{part.type}</text>
      <text x={w / 2} y={34} textAnchor="middle" fontSize="8" fill="#9e9e9e">not supported yet</text>
    </>
  );
}

export const PartView = memo(PartViewImpl);
