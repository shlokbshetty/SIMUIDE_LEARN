import type React from 'react';
import type { Point, Wire } from '../../project/types';
import { wireOutline } from './wireColors';
import { buildPath, type Route } from './wireRouting';

export interface WirePath {
  wire: Wire;
  from: Point;
  to: Point;
  route: Route;
  d: string;
}

export const wirePath = (wire: Wire, from: Point, to: Point, route: Route): WirePath => ({ wire, from, to, route, d: buildPath(route.points) });

interface WireHitsProps {
  paths: WirePath[];
  onClick: (id: string, e: React.MouseEvent) => void;
  onDoubleClick: (path: WirePath, e: React.MouseEvent) => void;
}

/** The invisible, wider area around each wire that takes clicks. */
export function WireHits({ paths, onClick, onDoubleClick }: WireHitsProps) {
  return (
    <g data-editing>
      {paths.map((p) => (
        <path
          key={p.wire.id} data-wire={p.wire.id} d={p.d} fill="none" stroke="transparent" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round"
          style={{ cursor: 'pointer' }}
          onClick={(e) => onClick(p.wire.id, e)}
          onDoubleClick={(e) => onDoubleClick(p, e)}
        />
      ))}
    </g>
  );
}

interface WireLayerProps {
  paths: WirePath[];
  selectedId: string | null;
  deleting: boolean;
  darkMode: boolean;
}

/** The wires as they are seen. Clicks go through to `WireHits` and the parts. */
export function WireLayer({ paths, selectedId, deleting, darkMode }: WireLayerProps) {
  return (
    <g data-wires style={{ pointerEvents: 'none' }}>
      {paths.map(({ wire, d, from, to }) => {
        const outline = deleting ? null : wireOutline(wire.color, darkMode);
        const line = { d, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
        return (
          <g key={wire.id}>
            {wire.id === selectedId && <path data-editing {...line} stroke="#0078d7" strokeOpacity={0.35} strokeWidth={9} />}
            {outline && <path {...line} stroke={outline} strokeWidth={3.5} />}
            <path {...line} stroke={deleting ? '#c62828' : wire.color} strokeWidth={2} />
            {[from, to].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={3} fill={wire.color} stroke={outline ?? 'white'} strokeWidth={0.5} />)}
          </g>
        );
      })}
    </g>
  );
}

/** Shortest segment, in screen pixels, that gets a handle for a new bend. */
const MIN_SEGMENT_PX = 36;

interface BendHandlesProps {
  path: WirePath;
  scale: number;
  onPress: (e: React.MouseEvent, index: number, added?: Point) => void;
  onAdd: (index: number, point: Point) => void;
  onRemove: (index: number) => void;
}

/** Handles for the selected wire: solid ones on its bends, and faint ones that add a bend when dragged. */
export function BendHandles({ path: { wire, route }, scale, onPress, onAdd, onRemove }: BendHandlesProps) {
  const handle = (key: string, p: Point, solid: boolean, title: string, onMouseDown: (e: React.MouseEvent) => void, onDouble: () => void) => (
    <g
      key={key} data-bend={solid ? 'bend' : 'new'} style={{ cursor: 'move' }}
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        onMouseDown(e);
      }}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => { e.stopPropagation(); onDouble(); }}
    >
      <title>{title}</title>
      <circle cx={p.x} cy={p.y} r={10 / scale} fill="transparent" />
      <circle
        cx={p.x} cy={p.y} r={(solid ? 5.5 : 4) / scale} fill={solid ? '#ffffff' : '#0078d7'} fillOpacity={solid ? 1 : 0.45}
        stroke={solid ? '#0078d7' : '#ffffff'} strokeWidth={(solid ? 2 : 1) / scale}
      />
    </g>
  );
  return (
    <g data-editing>
      {route.points.slice(1).map((b, i) => {
        const a = route.points[i];
        if (Math.hypot(b.x - a.x, b.y - a.y) * scale < MIN_SEGMENT_PX) return null;
        const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const index = route.bendsBefore[i];
        return handle(`new-${i}`, middle, false, 'Drag to bend the wire here', (e) => onPress(e, index, middle), () => onAdd(index, middle));
      })}
      {wire.bends?.map((p, i) => handle(`bend-${i}`, p, true, 'Drag to move · Double-click to remove', (e) => onPress(e, i), () => onRemove(i)))}
    </g>
  );
}
