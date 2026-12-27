import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useProjectStore } from '../../project/projectStore';
import type { Part, Point } from '../../project/types';
import { shiftBends } from '../../project/wires';
import { PartView } from './PartView';
import { drawerSide, PartInspector } from './PartInspector';
import { CanvasPin, drawnPartBounds, findNearestPin, partPins, pinPosition, recordTypePins, rotatedPartBounds, wireColorFor } from './pins';
import { buildPath, nearestOnRoute, Rect, routeWire, routeWires, WireLines } from './wireRouting';
import { BendHandles, WireHits, WireLayer, wirePath, type WirePath } from './WireLayer';
import { WireBar } from './WireBar';
import { findWireColor, WIRE_COLORS } from './wireColors';
import { DRAG_MIN_PX, snapBend, useBendDrag } from './useBendDrag';
import { isBreadboard, wireEnd } from './projectRoute';
import { partsInRect, rectBetween } from './arrange';
import { CANVAS_ID, freeSpot, isDialogOpen, isPartControl, keepFocusOnCanvas, nudge, onPlaceRequest, panToShow } from './keyboard';
import { SelectionBar } from './SelectionBar';
import { FaultOverlay, SimOverlay } from './SimOverlay';
import { evaluateMultimeter, type ProbeTarget } from './multimeter';
import { useSimBinding } from './useSimBinding';
import { useSimulationStore } from '../../store/simulationStore';
import { PART_DEFS } from '../../sim/parts';
import { Volume2, VolumeX } from 'lucide-react';

interface CircuitCanvasProps {
  activeTool: string;
  zoom: number;
  /** Part type picked in the parts list, placed on the next click. */
  placeType: string | null;
  showGrid: boolean;
  snapToGrid: boolean;
  darkMode: boolean;
  onZoomChange: (zoom: number) => void;
  onStatusChange: (msg: string) => void;
  onCoordinatesChange: (coords: { x: number; y: number }) => void;
  onPlaced: (part: Part) => void;
  /** Whether the property drawer shows for the selected part. */
  inspectorOpen: boolean;
  onInspectorOpenChange: (open: boolean) => void;
  /** Runs a menu action by its label. */
  onAction: (action: string) => void;
}

const GRID = 20;
/** Step for moving and placing parts with Snap to Grid off. */
const FREE_STEP = 1;
const SCROLLBAR_SIZE = 9;
const VIRTUAL_W = 2400;
const VIRTUAL_H = 1800;
const VIRTUAL_MIN_X = -200;
const VIRTUAL_MIN_Y = -200;

interface DragState {
  ids: string[];
  startX: number;
  startY: number;
  /** Where the mouse went down on screen. */
  clientX: number;
  clientY: number;
  dx: number;
  dy: number;
  moved: boolean;
  /** The property drawer was already showing. */
  inspecting: boolean;
}

/** A selection box being drawn, in canvas coordinates so zoom and pan don't disturb it. */
interface Marquee {
  start: { x: number; y: number };
  end: { x: number; y: number };
  /** Where the mouse went down on screen. */
  clientX: number;
  clientY: number;
  /** False until the mouse has moved far enough not to be a click. */
  drawn: boolean;
  /** Parts that stay selected whatever the box touches. */
  keep: string[];
}
/** Screen pixels the mouse moves before a press becomes a selection box. */
const MARQUEE_MIN_PX = 4;

/** Shift or Ctrl (Cmd on a Mac) adds to the selection. */
const addsToSelection = (e: React.MouseEvent) => e.shiftKey || e.ctrlKey || e.metaKey;
const selectedMessage = (n: number) => (n === 0 ? 'Nothing selected' : `${n} part${n === 1 ? '' : 's'} selected`);

/** Dev check: the engine's pin names must match the Wokwi element's. */
function checkPinNames(type: string, pinInfo: unknown) {
  const def = PART_DEFS.get(type);
  if (!def || !Array.isArray(pinInfo)) return;
  const names = new Set(pinInfo.map((p: { name: string }) => p.name));
  const missing = def.pins.filter((p) => !names.has(p));
  if (missing.length) console.error(`[sim] ${type}: pins ${missing.join(', ')} are not on the Wokwi element`);
}

function partRect(p: Part, dx = 0, dy = 0): Rect {
  return rotatedPartBounds(p, dx, dy);
}

export function CircuitCanvas({
  activeTool, zoom, placeType, showGrid, snapToGrid, darkMode,
  onZoomChange, onStatusChange, onCoordinatesChange, onPlaced, inspectorOpen, onInspectorOpenChange, onAction,
}: CircuitCanvasProps) {
  const parts = useProjectStore((s) => s.parts);
  const wires = useProjectStore((s) => s.wires);
  const selectedIds = useProjectStore((s) => s.selectedIds);
  const selectedWireId = useProjectStore((s) => s.selectedWireId);
  const actions = useProjectStore.getState;

  const containerRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 40, y: 40 });
  const panDrag = useRef<{ x: number; y: number } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [marquee, setMarquee] = useState<Marquee | null>(null);
  const [wireStart, setWireStart] = useState<CanvasPin | null>(null);
  const [wirePreview, setWirePreview] = useState<Point | null>(null);
  /** Bends placed so far in the wire being drawn. */
  const [wireBends, setWireBends] = useState<Point[]>([]);
  /** Colour picked for the wire being drawn, or null to go by its pins. */
  const [wireColor, setWireColor] = useState<string | null>(null);
  const [hoveredPin, setHoveredPin] = useState<CanvasPin | null>(null);
  const [redProbe, setRedProbe] = useState<ProbeTarget | null>(null);
  const [blackProbe, setBlackProbe] = useState<ProbeTarget | null>(null);
  const [nextProbe, setNextProbe] = useState<'red' | 'black'>('red');
  /** Set when a drag ends, so that the click that follows is ignored. */
  const justDragged = useRef(false);
  const inspectorRef = useRef<HTMLElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });
  const scrollDrag = useRef<{ axis: 'h' | 'v'; startMouse: number; startPan: number } | null>(null);
  const scale = zoom / 100;
  const step = snapToGrid ? GRID : FREE_STEP;

  const marqueeSelection = useCallback(
    (m: Marquee, end = m.end) => [...new Set([...m.keep, ...partsInRect(parts, rectBetween(m.start, end))])],
    [parts]
  );
  // While a box is drawn, show what it would select.
  const selected = useMemo(
    () => new Set(marquee?.drawn ? marqueeSelection(marquee) : selectedIds),
    [marquee, marqueeSelection, selectedIds]
  );
  const offsetOf = useCallback(
    (id: string) => (drag && drag.ids.includes(id) ? { dx: drag.dx, dy: drag.dy } : { dx: 0, dy: 0 }),
    [drag]
  );

  // ── Wokwi elements and their pins ─────────────────────────────────────────
  const elements = useRef(new Map<string, HTMLElement>());
  const [pinsVersion, setPinsVersion] = useState(0);

  const scanPins = useCallback(() => {
    let found = false;
    for (const p of useProjectStore.getState().parts) {
      const el = elements.current.get(p.id) as (HTMLElement & { pinInfo?: unknown }) | undefined;
      if (el && recordTypePins(p.type, el.pinInfo)) {
        found = true;
        if (import.meta.env.DEV) checkPinNames(p.type, el.pinInfo);
      }
    }
    if (found) setPinsVersion((v) => v + 1);
  }, []);

  const registerElement = useCallback((id: string, el: HTMLElement | null) => {
    if (el) elements.current.set(id, el);
    else elements.current.delete(id);
  }, []);

  useEffect(() => {
    // Elements publish pinInfo once upgraded, which can take a moment.
    const timers = [0, 50, 200, 600, 1500].map((d) => setTimeout(scanPins, d));
    return () => timers.forEach(clearTimeout);
  }, [parts, scanPins]);

  const [soundOn, setSoundOn] = useState(false);
  const isSimulating = useSimulationStore((s) => s.isRunning);
  const simView = useSimulationStore((s) => s.view);
  useSimBinding(elements, parts, soundOn);

  const allPins = useCallback((): CanvasPin[] => parts.flatMap((p) => partPins(p, offsetOf(p.id))),
    // pinsVersion: recompute once new pin layouts are known
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [parts, offsetOf, pinsVersion]);

  // ── Geometry ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setContainerSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toCanvas = useCallback((sx: number, sy: number, snap = false) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const x = (sx - rect.left - pan.x) / scale;
    const y = (sy - rect.top - pan.y) / scale;
    return snap ? { x: Math.round(x / step) * step, y: Math.round(y / step) * step } : { x, y };
  }, [pan, scale, step]);

  // ── Scrollbars ────────────────────────────────────────────────────────────
  useEffect(() => {
    const move = (e: MouseEvent) => {
      const d = scrollDrag.current;
      if (!d) return;
      if (d.axis === 'h') {
        const tw = containerSize.width - SCROLLBAR_SIZE;
        setPan((p) => ({ ...p, x: d.startPan - ((e.clientX - d.startMouse) / tw) * VIRTUAL_W * scale }));
      } else {
        const th = containerSize.height - SCROLLBAR_SIZE;
        setPan((p) => ({ ...p, y: d.startPan - ((e.clientY - d.startMouse) / th) * VIRTUAL_H * scale }));
      }
    };
    const up = () => { scrollDrag.current = null; };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [containerSize, scale]);

  // ── Wiring ────────────────────────────────────────────────────────────────
  const cancelWire = useCallback((msg?: string) => {
    setWireStart(null);
    setWirePreview(null);
    setWireBends([]);
    setWireColor(null);
    setHoveredPin(null);
    if (msg) onStatusChange(msg);
  }, [onStatusChange]);

  const finishWire = useCallback((end: CanvasPin | null) => {
    if (!wireStart) return;
    if (!end || (end.partId === wireStart.partId && end.pin === wireStart.pin)) return;
    const wire = actions().addWire(
      { partId: wireStart.partId, pin: wireStart.pin },
      { partId: end.partId, pin: end.pin },
      wireColor ?? wireColorFor(wireStart.pin, end.pin),
      wireBends
    );
    cancelWire(wire ? `Wire: ${wireStart.pin} → ${end.pin}` : 'Those pins are already connected');
  }, [wireStart, wireColor, wireBends, actions, cancelWire]);

  const clearProbes = useCallback(() => {
    setRedProbe(null);
    setBlackProbe(null);
    setNextProbe('red');
  }, []);

  // Clear when a run ends, but keep probes that were placed before it started.
  useEffect(() => (isSimulating ? clearProbes : undefined), [isSimulating, clearProbes]);

  useEffect(() => {
    if (activeTool !== 'wire' && wireStart) cancelWire();
    if (activeTool !== 'probe' && (redProbe || blackProbe)) clearProbes();
  }, [activeTool, wireStart, cancelWire, redProbe, blackProbe, clearProbes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isDialogOpen()) return;
      if (e.key === 'Escape' && wireStart) cancelWire('Wire drawing cancelled');
      if (e.key === 'Escape' && (redProbe || blackProbe)) {
        clearProbes();
        onStatusChange('Multimeter probes cleared');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [wireStart, cancelWire, redProbe, blackProbe, clearProbes, onStatusChange]);

  // ── Editing the selected wire ─────────────────────────────────────────────
  const setBends = useCallback((id: string, bends: Point[], message: string) => {
    actions().editWire(id, { bends });
    onStatusChange(message);
  }, [actions, onStatusChange]);
  const { bendDrag, isBending, startBend } = useBendDrag(toCanvas, step, useCallback((id, bends) => {
    // Letting go isn't a click on the canvas.
    justDragged.current = true;
    if (bends) setBends(id, bends, 'Wire bent');
  }, [setBends]));

  const colorWire = useCallback((value: string) => {
    const name = findWireColor(value)?.name ?? value;
    if (activeTool === 'wire' && wireStart) {
      setWireColor(value);
      onStatusChange(`Drawing a ${name.toLowerCase()} wire`);
    } else if (selectedWireId) {
      actions().editWire(selectedWireId, { color: value });
      onStatusChange(`Wire colour: ${name}`);
    }
  }, [activeTool, wireStart, selectedWireId, actions, onStatusChange]);

  // Other tools don't show the selection, so Delete must not act on it.
  useEffect(() => {
    if (activeTool !== 'select' && activeTool !== 'pan' && selectedWireId) actions().selectWire(null);
  }, [activeTool, selectedWireId, actions]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isDialogOpen()) return;
      if (e.key === 'Escape' && selectedWireId && !isBending) { actions().selectWire(null); return; }
      const el = e.target;
      const typing = el instanceof HTMLElement && (el.isContentEditable || el.matches('input:not([type=range]), textarea, select'));
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      const color = WIRE_COLORS.find((c) => c.key === e.key);
      if (color) colorWire(color.value);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedWireId, isBending, actions, colorWire]);

  // ── Mouse handlers ────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    onCoordinatesChange(toCanvas(e.clientX, e.clientY, true));
    if (activeTool === 'wire' || activeTool === 'probe') {
      const raw = toCanvas(e.clientX, e.clientY);
      const nearest = findNearestPin(raw, allPins());
      setHoveredPin(nearest);
      if (activeTool === 'wire' && wireStart) setWirePreview(nearest ? { x: nearest.x, y: nearest.y } : raw);
    } else if (hoveredPin) {
      setHoveredPin(null);
    }
    if (drag) {
      // A click with a shaky hand isn't a drag.
      if (!drag.moved && Math.hypot(e.clientX - drag.clientX, e.clientY - drag.clientY) < DRAG_MIN_PX) return;
      const raw = toCanvas(e.clientX, e.clientY);
      const dx = Math.round((raw.x - drag.startX) / step) * step;
      const dy = Math.round((raw.y - drag.startY) / step) * step;
      if (dx !== drag.dx || dy !== drag.dy) setDrag({ ...drag, dx, dy, moved: true });
      return;
    }
    if (panDrag.current) setPan({ x: e.clientX - panDrag.current.x, y: e.clientY - panDrag.current.y });
  }, [onCoordinatesChange, toCanvas, activeTool, allPins, wireStart, hoveredPin, drag, step]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (activeTool === 'pan' || e.button === 1 || (e.button === 0 && e.altKey)) {
      panDrag.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      setIsPanning(true);
      e.preventDefault();
    }
  }, [activeTool, pan]);

  const endDrag = useCallback(() => {
    if (drag) {
      // One undo step per drag.
      if (drag.moved) {
        actions().select(drag.ids);
        actions().moveParts(drag.ids, drag.dx, drag.dy);
        onStatusChange(drag.ids.length === 1 ? 'Part moved' : `${drag.ids.length} parts moved`);
      }
      setDrag(null);
    }
    panDrag.current = null;
    setIsPanning(false);
  }, [drag, actions, onStatusChange]);

  const handleMouseUp = useCallback(() => {
    if (drag?.moved) justDragged.current = true;
    endDrag();
  }, [drag, endDrag]);

  const startMarquee = useCallback((e: React.MouseEvent) => {
    if (activeTool !== 'select' || e.button !== 0 || e.altKey) return;
    const start = toCanvas(e.clientX, e.clientY);
    setMarquee({
      start, end: start, clientX: e.clientX, clientY: e.clientY, drawn: false,
      keep: addsToSelection(e) ? actions().selectedIds : [],
    });
  }, [activeTool, toCanvas, actions]);

  // Follow the mouse on the window, so the box survives leaving the canvas.
  useEffect(() => {
    if (!marquee) return;
    const finish = (e: MouseEvent) => {
      setMarquee(null);
      if (!marquee.drawn && Math.hypot(e.clientX - marquee.clientX, e.clientY - marquee.clientY) < MARQUEE_MIN_PX) return;
      justDragged.current = true;
      const ids = marqueeSelection(marquee, toCanvas(e.clientX, e.clientY));
      actions().select(ids);
      onStatusChange(selectedMessage(ids.length));
    };
    const move = (e: MouseEvent) => {
      // The button was released outside the browser window.
      if (!(e.buttons & 1)) { finish(e); return; }
      const drawn = marquee.drawn || Math.hypot(e.clientX - marquee.clientX, e.clientY - marquee.clientY) >= MARQUEE_MIN_PX;
      if (drawn) setMarquee({ ...marquee, drawn, end: toCanvas(e.clientX, e.clientY) });
    };
    const cancel = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMarquee(null);
      // Letting go of the button afterwards isn't a click on the canvas.
      justDragged.current = true;
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', finish);
    window.addEventListener('keydown', cancel);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', finish);
      window.removeEventListener('keydown', cancel);
    };
  }, [marquee, marqueeSelection, toCanvas, actions, onStatusChange]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (justDragged.current) { justDragged.current = false; return; }
    if (activeTool === 'probe') {
      const nearest = findNearestPin(toCanvas(e.clientX, e.clientY), allPins());
      if (!nearest) return;
      const owner = actions().parts.find((p) => p.id === nearest.partId);
      const target: ProbeTarget = {
        partId: nearest.partId,
        pin: nearest.pin,
        label: `${owner?.label ?? nearest.partId}.${nearest.pin}`,
      };
      if (nextProbe === 'red') {
        setRedProbe(target);
        setNextProbe('black');
        onStatusChange(`Red probe on ${target.label} — click another pin for Black (COM) probe`);
      } else {
        setBlackProbe(target);
        setNextProbe('red');
        onStatusChange(`Black (COM) probe on ${target.label}`);
      }
      return;
    }
    if (activeTool === 'wire') {
      const nearest = findNearestPin(toCanvas(e.clientX, e.clientY), allPins());
      if (!nearest) {
        if (!wireStart) return;
        const last = wireBends[wireBends.length - 1];
        const bend = snapBend(toCanvas(e.clientX, e.clientY), [last ?? wireStart], step);
        // The second click of a double-click lands on the same spot.
        if (last?.x !== bend.x || last.y !== bend.y) setWireBends([...wireBends, bend]);
        return;
      }
      if (!wireStart) {
        setWireStart(nearest);
        setWirePreview({ x: nearest.x, y: nearest.y });
        onStatusChange(`Wire from ${nearest.pin}: click another pin to connect`);
      } else {
        finishWire(nearest);
      }
      return;
    }
    if (activeTool === 'place' && placeType) {
      const pos = toCanvas(e.clientX, e.clientY, true);
      const part = actions().addPart(placeType, pos.x, pos.y);
      onStatusChange(`Placed ${part.label} at (${pos.x}, ${pos.y})`);
      onPlaced(part);
      return;
    }
    if (activeTool === 'select' && !addsToSelection(e)) actions().clearSelection();
  }, [activeTool, toCanvas, allPins, wireStart, finishWire, onStatusChange, placeType, actions, onPlaced, nextProbe, wireBends, step]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (activeTool === 'wire' && wireStart) {
      const nearest = findNearestPin(toCanvas(e.clientX, e.clientY), allPins());
      if (nearest) finishWire(nearest);
      else cancelWire('Wire drawing cancelled');
    }
  }, [activeTool, wireStart, toCanvas, allPins, finishWire, cancelWire]);

  const handlePartClick = useCallback((id: string, e: React.MouseEvent) => {
    if (justDragged.current) { justDragged.current = false; return; }
    const part = actions().parts.find((p) => p.id === id);
    if (!part) return;
    if (activeTool === 'delete') {
      actions().removeParts([id]);
      onStatusChange(`Deleted ${part.label} (${part.type})`);
      return;
    }
    if (addsToSelection(e)) {
      actions().toggleSelect(id);
      onStatusChange(selectedMessage(actions().selectedIds.length));
      return;
    }
    actions().select([id]);
    if (isSimulating && activeTool === 'select' && part.type === 'pir') {
      useSimulationStore.getState().setInput(id, 1, 'motion');
      onStatusChange(`${part.label}: motion detected`);
      return;
    }
    const hint = !inspectorOpen ? ' · Right-click to edit its properties' : part.type === 'pir' ? ' · Click it while simulating to trigger it' : '';
    onStatusChange(`Selected ${part.label} (${part.type})${hint}`);
  }, [activeTool, actions, onStatusChange, isSimulating, inspectorOpen]);

  const handlePartMouseDown = useCallback((id: string, e: React.MouseEvent) => {
    if (activeTool !== 'select' || e.button !== 0) return;
    e.stopPropagation();
    const sel = actions().selectedIds;
    let ids = sel;
    if (!sel.includes(id)) {
      // Adding to the selection waits for the click, or for the drag to end.
      ids = addsToSelection(e) ? [...sel, id] : [id];
      if (!addsToSelection(e)) actions().select(ids);
    }
    const raw = toCanvas(e.clientX, e.clientY);
    setDrag({ ids, startX: raw.x, startY: raw.y, clientX: e.clientX, clientY: e.clientY, dx: 0, dy: 0, moved: false, inspecting: inspectorOpen && sel.length === 1 });
  }, [activeTool, actions, toCanvas, inspectorOpen]);

  /** Opens a part's properties with its value ready to edit, or its label if `orLabel` and it has none. */
  const editProperties = useCallback((id: string, orLabel: boolean) => {
    actions().select([id]);
    onInspectorOpenChange(true);
    // Once the drawer is on screen.
    requestAnimationFrame(() => {
      const drawer = inspectorRef.current;
      const field = drawer?.querySelector<HTMLInputElement>('[data-value-field]') ?? (orLabel ? drawer?.querySelector('input') : null);
      field?.focus();
      if (field?.type === 'text') field.select();
    });
  }, [actions, onInspectorOpenChange]);

  const handlePartContextMenu = useCallback((id: string) => {
    if (activeTool !== 'select' && activeTool !== 'pan') return;
    const { selectedIds: ids } = actions();
    // Properties are for one part. Several keep their selection, and the bar with what can be done with them.
    if (ids.length > 1 && ids.includes(id)) onStatusChange(selectedMessage(ids.length));
    else editProperties(id, false);
  }, [activeTool, actions, editProperties, onStatusChange]);

  // ── Keyboard ──────────────────────────────────────────────────────────────
  /** Whether focus is moving because of a key. A click selects parts by its own rules. */
  const byKey = useRef(false);
  useEffect(() => {
    const onKey = () => { byKey.current = true; };
    const onPress = () => { byKey.current = false; };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('mousedown', onPress, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('mousedown', onPress, true);
    };
  }, []);

  const showPart = useCallback((id: string) => {
    const part = actions().parts.find((p) => p.id === id);
    if (!part) return;
    const view = { width: containerSize.width - SCROLLBAR_SIZE, height: containerSize.height - SCROLLBAR_SIZE };
    setPan((p) => panToShow(partRect(part), p, scale, view));
  }, [actions, containerSize, scale]);

  const handlePartFocus = useCallback((id: string) => {
    if (!byKey.current) return;
    if (!actions().selectedIds.includes(id)) actions().select([id]);
    showPart(id);
  }, [actions, showPart]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const canvas = containerRef.current;
      const onCanvas = e.target === document.body || (e.target instanceof Node && canvas?.contains(e.target));
      if (!onCanvas || drag || isPartControl(e) || isDialogOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
      const ids = actions().selectedIds;
      if (ids.length === 0) return;
      if (e.key === 'Enter' && ids.length === 1 && (activeTool === 'select' || activeTool === 'pan')) {
        e.preventDefault();
        editProperties(ids[0], true);
        return;
      }
      const by = nudge(e.key, e.shiftKey, step);
      if (!by) return;
      e.preventDefault();
      actions().moveParts(ids, by.dx, by.dy, `nudge-${ids.join()}`);
      const focused = e.target instanceof Element ? e.target.getAttribute('data-part-id') : null;
      const shown = actions().parts.find((p) => p.id === (focused && ids.includes(focused) ? focused : ids[0]));
      if (!shown) return;
      showPart(shown.id);
      onStatusChange(ids.length === 1 ? `Moved ${shown.label} to (${shown.x}, ${shown.y})` : `Moved ${ids.length} parts`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actions, activeTool, drag, editProperties, onStatusChange, showPart, step]);

  useEffect(() => onPlaceRequest((type) => {
    const middle = { x: (containerSize.width / 2 - pan.x) / scale, y: (containerSize.height / 2 - pan.y) / scale };
    const spot = freeSpot(type, actions().parts, middle, step);
    const part = actions().addPart(type, spot.x, spot.y);
    onPlaced(part);
    onStatusChange(`Placed ${part.label} at (${part.x}, ${part.y}) · Arrow keys move it, Enter edits it`);
    // Once it is on screen.
    requestAnimationFrame(() => containerRef.current?.querySelector<SVGElement>(`[data-part-id="${CSS.escape(part.id)}"]`)?.focus());
  }), [actions, containerSize, pan, scale, step, onPlaced, onStatusChange]);

  const handleWireClick = useCallback((wireId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeTool === 'delete') {
      actions().removeWires([wireId]);
      onStatusChange('Wire deleted');
      return;
    }
    if (justDragged.current) { justDragged.current = false; return; }
    actions().selectWire(wireId);
    onStatusChange('Wire selected · Drag a handle to bend it');
  }, [activeTool, actions, onStatusChange]);

  const addBend = useCallback((id: string, index: number, point: Point) => {
    const bends = [...(actions().wires.find((w) => w.id === id)?.bends ?? [])];
    bends.splice(index, 0, point);
    setBends(id, bends, 'Bend added');
  }, [actions, setBends]);

  const handleWireDoubleClick = useCallback((path: WirePath, e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeTool !== 'select') return;
    const { point, index } = nearestOnRoute(path.route, toCanvas(e.clientX, e.clientY));
    addBend(path.wire.id, index, point);
  }, [activeTool, toCanvas, addBend]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const newZoom = Math.round(Math.min(Math.max(scale * (e.deltaY < 0 ? 1.1 : 0.9), 0.25), 3) * 100);
    const f = newZoom / 100 / scale;
    setPan({ x: mx - (mx - pan.x) * f, y: my - (my - pan.y) * f });
    onZoomChange(newZoom);
  }, [scale, pan, onZoomChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('component');
    if (!type) return;
    const pos = toCanvas(e.clientX, e.clientY, true);
    const part = actions().addPart(type, pos.x, pos.y);
    onStatusChange(`Placed ${part.label}`);
    onPlaced(part);
  }, [toCanvas, actions, onStatusChange, onPlaced]);

  // Keep auto-fit through panel changes until the student moves the camera.
  const autoFit = useRef(true);
  const lastFit = useRef({ pan, zoom });
  useEffect(() => {
    if (pan !== lastFit.current.pan || zoom !== lastFit.current.zoom) autoFit.current = false;
  }, [pan, zoom]);
  // Fit all parts in view (toolbar and menu send this event).
  useEffect(() => {
    const fit = () => {
      const position = (x: number, y: number, z: number) => {
        lastFit.current = { pan: { x, y }, zoom: z };
        autoFit.current = true;
        setPan(lastFit.current.pan);
        onZoomChange(z);
      };
      const ps = useProjectStore.getState().parts;
      if (ps.length === 0) { position(40, 40, 100); return; }
      const bends = useProjectStore.getState().wires.flatMap((w) => w.bends ?? []);
      const rects = [...ps.map((p) => partRect(p)), ...bends.map((b) => ({ ...b, w: 0, h: 0 }))];
      const minX = Math.min(...rects.map((r) => r.x)), minY = Math.min(...rects.map((r) => r.y));
      const maxX = Math.max(...rects.map((r) => r.x + r.w)), maxY = Math.max(...rects.map((r) => r.y + r.h));
      const vw = containerSize.width - SCROLLBAR_SIZE, vh = containerSize.height - SCROLLBAR_SIZE;
      const s = Math.min(vw / (maxX - minX + 80), vh / (maxY - minY + 80), 1.5);
      const z = Math.max(25, Math.min(300, Math.round(s * 100)));
      position(vw / 2 - (minX + maxX) * z / 200, vh / 2 - (minY + maxY) * z / 200, z);
    };
    const canvas = containerRef.current;
    if (autoFit.current && canvas?.clientWidth && canvas.clientWidth === Math.round(containerSize.width)
      && canvas.clientHeight === Math.round(containerSize.height)) {
      fit();
    }
    window.addEventListener('simuide-reset-view', fit);
    return () => window.removeEventListener('simuide-reset-view', fit);
  }, [containerSize, onZoomChange]);

  // ── Derived drawing data ──────────────────────────────────────────────────
  const partById = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts]);

  /** What wires go around, where it is while being dragged. */
  const obstacles = useMemo(() => parts.filter((p) => !isBreadboard(p)).map((p) => {
    const o = offsetOf(p.id);
    return drawnPartBounds({ ...p, x: p.x + o.dx, y: p.y + o.dy });
  }), [parts, offsetOf]);

  const wirePaths = useMemo(() => {
    const at = (p: Part, o: { dx: number; dy: number }) => ({ ...p, x: p.x + o.dx, y: p.y + o.dy });
    const shown = wires.flatMap((w) => {
      const a = partById.get(w.from.partId);
      const b = partById.get(w.to.partId);
      if (!a || !b) return [];
      const oa = offsetOf(a.id), ob = offsetOf(b.id);
      const from = pinPosition(a, w.from.pin, oa);
      const to = pinPosition(b, w.to.pin, ob);
      if (!from || !to) return [];
      const bends = bendDrag?.wireId === w.id ? bendDrag.bends : shiftBends(w, oa, ob).bends ?? [];
      return [{ wire: { ...w, bends }, from: wireEnd(at(a, oa), from), to: wireEnd(at(b, ob), to), bends }];
    });
    const routes = routeWires(shown, obstacles);
    return shown.map((s, i) => wirePath(s.wire, s.from.pin, s.to.pin, routes[i]));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wires, partById, obstacles, offsetOf, bendDrag, pinsVersion]);
  const selectedWire = (activeTool === 'select' || activeTool === 'pan') && !marquee?.drawn ? wires.find((w) => w.id === selectedWireId) : undefined;
  const selectedPath = selectedWire && wirePaths.find((p) => p.wire.id === selectedWire.id);

  // On a first press the drawer waits for the button to be let go, or it could open under the mouse and take the click.
  const inspectedPart = inspectorOpen && (activeTool === 'select' || activeTool === 'pan') && selectedIds.length === 1
    && !marquee?.drawn && (!drag || (drag.inspecting && !drag.moved)) ? partById.get(selectedIds[0]) : undefined;
  const inspectedRect = inspectedPart && partRect(inspectedPart);

  const trackW = containerSize.width - SCROLLBAR_SIZE;
  const trackH = containerSize.height - SCROLLBAR_SIZE;
  const viewW = containerSize.width / scale;
  const viewH = containerSize.height / scale;
  const hThumb = Math.max(30, Math.min(trackW, (viewW / VIRTUAL_W) * trackW));
  const vThumb = Math.max(30, Math.min(trackH, (viewH / VIRTUAL_H) * trackH));
  const hPos = Math.max(0, Math.min(trackW - hThumb, ((-pan.x / scale - VIRTUAL_MIN_X) / VIRTUAL_W) * trackW));
  const vPos = Math.max(0, Math.min(trackH - vThumb, ((-pan.y / scale - VIRTUAL_MIN_Y) / VIRTUAL_H) * trackH));

  const cursorClass =
    drag ? 'cursor-grabbing'
      : activeTool === 'pan' || isPanning ? 'cursor-grab active:cursor-grabbing'
        : activeTool === 'wire' || activeTool === 'place' ? 'cursor-crosshair'
          : activeTool === 'delete' ? 'cursor-pointer' : 'cursor-default';

  const hint =
    activeTool === 'place' && placeType ? { bg: '#0078d7', text: 'Click to place · Esc to cancel' }
      : activeTool === 'wire' ? { bg: '#1565c0', text: wireStart ? 'Click a pin to connect, or empty space to add a bend · Esc to cancel' : 'Click a pin to start drawing a wire' }
        : activeTool === 'delete' ? { bg: '#c62828', text: 'Click a part or wire to delete it' } : null;

  const partView = (p: Part) => {
    const o = offsetOf(p.id);
    return (
      <PartView
        key={p.id}
        part={p}
        selected={selected.has(p.id)}
        dx={o.dx}
        dy={o.dy}
        passThrough={activeTool === 'wire' || activeTool === 'probe' || activeTool === 'place'}
        onFocus={handlePartFocus}
        onClick={handlePartClick}
        onMouseDown={handlePartMouseDown}
        onContextMenu={handlePartContextMenu}
        registerElement={registerElement}
      />
    );
  };

  const wireHits = <WireHits paths={wirePaths} onClick={handleWireClick} onDoubleClick={handleWireDoubleClick} />;

  const isHovered = (p: CanvasPin) => hoveredPin?.partId === p.partId && hoveredPin?.pin === p.pin;

  return (
    <div className={`flex-1 flex flex-col overflow-hidden border-r relative ${darkMode ? 'bg-[#181b20] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}>
      {isSimulating && (
        <button
          onClick={() => setSoundOn((v) => !v)}
          title={soundOn ? 'Mute buzzers' : 'Play buzzer sound'}
          className="absolute top-2 left-2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md shadow"
          style={{ background: darkMode ? '#3c3c3c' : '#fff', color: darkMode ? '#ccc' : '#333', border: darkMode ? '1px solid #555' : '1px solid #c0c0c0' }}
        >
          {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
          {soundOn ? 'Sound on' : 'Sound off'}
        </button>
      )}
      {activeTool === 'select' && selectedIds.length > 1 && !marquee?.drawn && !drag?.moved && (
        <SelectionBar count={selectedIds.length} darkMode={darkMode} onAction={onAction} />
      )}
      {selectedWire && !bendDrag && (
        <WireBar
          wire={selectedWire}
          darkMode={darkMode}
          onColor={colorWire}
          onReset={() => setBends(selectedWire.id, [], 'Wire back to auto-route')}
          onDelete={() => onAction('Delete')}
        />
      )}
      {inspectedPart && inspectedRect && (
        <PartInspector
          ref={inspectorRef}
          part={inspectedPart}
          parts={parts}
          side={drawerSide(pan.x + inspectedRect.x * scale, pan.x + (inspectedRect.x + inspectedRect.w) * scale, containerSize.width)}
          belowButton={isSimulating}
          onClose={() => {
            onInspectorOpenChange(false);
            onStatusChange('Right-click a part, or press Enter on it, to edit its properties');
            keepFocusOnCanvas();
          }}
          onLeave={() => containerRef.current?.querySelector<SVGElement>(`[data-part-id="${CSS.escape(inspectedPart.id)}"]`)?.focus()}
          onEdit={(edit, summary, gesture) => {
            actions().editPart(inspectedPart.id, edit, gesture);
            onStatusChange(summary);
          }}
        />
      )}
      {activeTool === 'probe' && (() => {
        void simView;
        const { probePin: probeFn, probeContinuity } = useSimulationStore.getState();
        const redReading = isSimulating && redProbe ? probeFn(redProbe.partId, redProbe.pin) : null;
        const blackReading = isSimulating && blackProbe ? probeFn(blackProbe.partId, blackProbe.pin) : null;
        const connected = isSimulating && redProbe && blackProbe ? probeContinuity(redProbe, blackProbe) : false;
        const meter = evaluateMultimeter(redReading, blackReading, connected);
        return (
          <div
            role="status"
            className={`absolute top-3 right-4 z-20 w-[228px] rounded-xl border p-3 shadow-lg text-[11.5px] ${
              darkMode ? 'bg-[#1f232a]/95 border-white/15 text-[#e2e8f0]' : 'bg-white/95 border-[#d0d5d3] text-[#191e25]'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold tracking-tight">Multimeter</span>
              <button
                type="button"
                onClick={clearProbes}
                className="text-[10.5px] opacity-70 hover:opacity-100"
              >
                Clear
              </button>
            </div>
            <div className={`font-mono text-[20px] font-bold mb-1.5 ${meter.deltaText === 'FLOAT' ? 'text-[#d97706]' : darkMode ? 'text-[#ff9b68]' : 'text-[#c84b14]'}`}>
              {isSimulating ? meter.deltaText : 'Stopped'}
            </div>
            <div className="space-y-0.5 font-mono text-[10.5px]">
              <div className="flex justify-between gap-2">
                <span className={`font-semibold ${darkMode ? 'text-[#f87171]' : 'text-[#dc2626]'}`}>V+ {redProbe?.label ?? '—'}</span>
                <span>{meter.redText}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="opacity-80 font-semibold">COM {blackProbe?.label ?? '—'}</span>
                <span>{meter.blackText}</span>
              </div>
            </div>
            <p className="mt-1.5 text-[10.5px] opacity-75">
              {isSimulating ? meter.status : 'Start simulation to read live voltage.'}
            </p>
          </div>
        );
      })()}
      <div
        id={CANVAS_ID}
        ref={containerRef}
        role="application"
        aria-label="Circuit canvas"
        aria-describedby="canvas-keys"
        tabIndex={-1}
        className={`flex-1 overflow-hidden relative ${cursorClass}`}
        onMouseMove={handleMouseMove}
        onMouseDownCapture={() => {
          justDragged.current = false;
          // Apply what is being typed before the press changes the selection.
          const focused = document.activeElement;
          if (focused instanceof HTMLElement && inspectorRef.current?.contains(focused)) focused.blur();
        }}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={endDrag}
        onClick={handleCanvasClick}
        onContextMenu={handleContextMenu}
        onWheel={handleWheel}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <p id="canvas-keys" className="sr-only">
          Tab moves between parts. Arrow keys move the selected part, and Shift with an arrow moves it further.
          Enter edits its properties, R rotates it and Delete removes it.
        </p>
        <svg width="100%" height="100%" style={{ display: 'block', userSelect: 'none' }} onMouseDown={startMarquee}>
          <defs>
            <pattern id="smallGrid" width={GRID * scale} height={GRID * scale} patternUnits="userSpaceOnUse" x={pan.x - GRID * scale / 2} y={pan.y - GRID * scale / 2}>
              <circle cx={GRID * scale / 2} cy={GRID * scale / 2} r={scale < 0.6 ? 0.65 : 1} fill={darkMode ? '#3c424a' : '#d5d9d8'} />
            </pattern>
          </defs>
          <rect data-paper width="100%" height="100%" fill={darkMode ? '#181b20' : '#fcfcfa'} />
          {showGrid && <rect width="100%" height="100%" fill="url(#smallGrid)" />}

          {/* What is marked data-editing stays out of exported files (exportSvg.ts). */}
          <g data-circuit transform={`translate(${pan.x}, ${pan.y}) scale(${scale})`}>
            {parts.filter(isBreadboard).map(partView)}
            {/* Under the parts, so that wires don't cover switches and knobs. */}
            {activeTool === 'select' && wireHits}
            {parts.filter((p) => !isBreadboard(p)).map(partView)}

            <SimOverlay parts={parts} offsetOf={offsetOf} />

            <WireLayer paths={wirePaths} selectedId={selectedWire?.id ?? null} deleting={activeTool === 'delete'} darkMode={darkMode} />
            {activeTool === 'delete' && wireHits}
            {selectedPath && (
              <BendHandles
                path={selectedPath}
                scale={scale}
                onPress={(e, index, added) => startBend(e, selectedPath.wire, [selectedPath.from, selectedPath.to], index, added)}
                onAdd={(index, point) => addBend(selectedPath.wire.id, index, point)}
                onRemove={(index) => setBends(selectedPath.wire.id, (selectedPath.wire.bends ?? []).filter((_, i) => i !== index), 'Bend removed')}
              />
            )}

            <FaultOverlay parts={parts} wires={wires} offsetOf={offsetOf} />

            {wireStart && wirePreview && (() => {
              const start = partById.get(wireStart.partId);
              if (!start) return null;
              const lines = new WireLines();
              wirePaths.forEach((p) => lines.add(p.route.points));
              const { points } = routeWire(wireEnd(start, wireStart), { pin: wirePreview, rect: null }, wireBends, obstacles, lines);
              return (
                <path
                  data-editing
                  d={buildPath(points)}
                  fill="none" stroke={wireColor ?? '#1b9e1b'} strokeWidth={2} strokeDasharray="6 3" strokeLinecap="round" opacity={0.7}
                />
              );
            })()}

            {(activeTool === 'wire' || activeTool === 'probe') && allPins().map((pin) => (
              <circle
                data-editing
                key={`pin-${pin.partId}-${pin.pin}`}
                cx={pin.x} cy={pin.y} r={isHovered(pin) ? 6 : 3.5}
                fill={isHovered(pin) ? (activeTool === 'probe' ? '#dc2626' : '#ff4081') : (activeTool === 'probe' ? '#2563eb' : '#4caf50')}
                stroke="white" strokeWidth="1" opacity="0.85"
                style={{ pointerEvents: 'none' }}
              />
            ))}

            {hoveredPin && (activeTool === 'wire' || activeTool === 'probe') && (
              <g data-editing style={{ pointerEvents: 'none' }}>
                <rect x={hoveredPin.x + 10} y={hoveredPin.y - 22} width={Math.max(hoveredPin.pin.length * 7 + 12, 32)} height={18} rx="4" fill="rgba(0,0,0,0.85)" />
                <text x={hoveredPin.x + 16} y={hoveredPin.y - 9} fontSize="10" fill="white" fontFamily="monospace">{hoveredPin.pin}</text>
              </g>
            )}

            {activeTool === 'probe' && [
              { probe: redProbe, color: '#dc2626', tag: 'V+' },
              { probe: blackProbe, color: '#1e293b', tag: 'COM' },
            ].map(({ probe, color, tag }) => {
              if (!probe) return null;
              const owner = partById.get(probe.partId);
              if (!owner) return null;
              const pos = pinPosition(owner, probe.pin, offsetOf(owner.id));
              if (!pos) return null;
              return (
                <g data-editing key={tag} style={{ pointerEvents: 'none' }}>
                  <circle cx={pos.x} cy={pos.y} r={7} fill={color} stroke="#ffffff" strokeWidth={2} />
                  <text x={pos.x} y={pos.y - 10} textAnchor="middle" fontSize="9" fontWeight="700" fill={color} fontFamily="monospace">{tag}</text>
                </g>
              );
            })}

            {marquee?.drawn && (() => {
              const r = rectBetween(marquee.start, marquee.end);
              return (
                <rect
                  data-editing data-marquee x={r.x} y={r.y} width={r.w} height={r.h}
                  fill="#0078d7" fillOpacity={0.1} stroke="#0078d7" strokeWidth={1} vectorEffect="non-scaling-stroke"
                  style={{ pointerEvents: 'none' }}
                />
              );
            })()}

            <g data-editing opacity="0.2">
              <line x1="0" y1="-20" x2="0" y2="20" stroke="#888" strokeWidth="1" />
              <line x1="-20" y1="0" x2="20" y2="0" stroke="#888" strokeWidth="1" />
            </g>
          </g>
        </svg>

        {hint && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-white text-[11px] px-3 py-1 rounded-full shadow pointer-events-none" style={{ background: hint.bg }}>
            {hint.text}
          </div>
        )}

        {parts.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="canvas-empty text-[14px]">Drag parts here</p>
          </div>
        )}

        <div
          className={`absolute bottom-0 left-0 border-t ${darkMode ? 'bg-[#252526] border-[#3c3c3c]' : 'bg-transparent border-transparent'}`}
          style={{ height: SCROLLBAR_SIZE, width: trackW, zIndex: 10 }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => {
            e.preventDefault(); e.stopPropagation();
            const click = e.clientX - e.currentTarget.getBoundingClientRect().left;
            setPan((p) => ({ ...p, x: -((click / trackW) * VIRTUAL_W + VIRTUAL_MIN_X - viewW / 2) * scale }));
          }}
        >
          <div
            className="absolute top-[2px] rounded-full bg-[#939d9c]/45 hover:bg-[#888] active:bg-[#666] transition-colors"
            style={{ height: SCROLLBAR_SIZE - 4, width: hThumb, left: hPos, cursor: 'pointer' }}
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); scrollDrag.current = { axis: 'h', startMouse: e.clientX, startPan: pan.x }; }}
          />
        </div>
        <div
          className={`absolute top-0 right-0 border-l ${darkMode ? 'bg-[#252526] border-[#3c3c3c]' : 'bg-transparent border-transparent'}`}
          style={{ width: SCROLLBAR_SIZE, height: trackH, zIndex: 10 }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => {
            e.preventDefault(); e.stopPropagation();
            const click = e.clientY - e.currentTarget.getBoundingClientRect().top;
            setPan((p) => ({ ...p, y: -((click / trackH) * VIRTUAL_H + VIRTUAL_MIN_Y - viewH / 2) * scale }));
          }}
        >
          <div
            className="absolute left-[2px] rounded-full bg-[#939d9c]/45 hover:bg-[#888] active:bg-[#666] transition-colors"
            style={{ width: SCROLLBAR_SIZE - 4, height: vThumb, top: vPos, cursor: 'pointer' }}
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); scrollDrag.current = { axis: 'v', startMouse: e.clientY, startPan: pan.y }; }}
          />
        </div>
        <div
          className={`absolute bottom-0 right-0 border-t border-l ${darkMode ? 'bg-[#252526] border-[#3c3c3c]' : 'bg-transparent border-transparent'}`}
          style={{ width: SCROLLBAR_SIZE, height: SCROLLBAR_SIZE, zIndex: 10 }}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
}
