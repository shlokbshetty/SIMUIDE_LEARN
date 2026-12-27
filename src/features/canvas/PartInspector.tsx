import { forwardRef, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { PartEdit } from '../../project/projectStore';
import type { Part } from '../../project/types';
import { isLed, ledColor, LED_COLORS, numberAttr } from '../../sim/parts';
import { partName } from './ComponentPanel';
import {
  checkLabel, formatQuantity, LABEL_MAX, parseQuantity, READINGS, splitQuantity, VALUES, type Reading, type ValueProperty,
} from './partProperties';
import { LED_GLOW } from './partVisuals';

const ROTATIONS = [0, 90, 180, 270];
/** The drawer's width with its margins (.part-inspector in studio.css). */
const DRAWER_SPACE = 276;

/** The side of the canvas where the drawer leaves the part in view; right if neither or both do. */
export function drawerSide(left: number, right: number, canvasWidth: number): 'left' | 'right' {
  return right > canvasWidth - DRAWER_SPACE && left > DRAWER_SPACE ? 'left' : 'right';
}

interface PartInspectorProps {
  part: Part;
  parts: Part[];
  side: 'left' | 'right';
  /** Leave room for the sound button in the canvas's top left corner. */
  belowButton: boolean;
  onEdit: (edit: PartEdit, summary: string, gesture?: string) => void;
  onClose: () => void;
  /** Escape, with no edit to cancel: go back to the part. */
  onLeave: () => void;
}

/** The selected part's properties, floating over the side of the canvas. Changes apply as they are made. */
export const PartInspector = forwardRef<HTMLElement, PartInspectorProps>(function PartInspector(
  { part, parts, side, belowButton, onEdit, onClose, onLeave }, ref
) {
  const value = VALUES[part.type];
  const rotation = ((part.rotation % 360) + 360) % 360;
  return (
    <aside
      ref={ref}
      className="part-inspector"
      data-side={side}
      data-below-button={belowButton || undefined}
      aria-label={`${part.label} properties`}
      onKeyDown={(e) => {
        // The fields prevent the default when Escape cancels an edit.
        if (e.key === 'Escape' && !e.defaultPrevented) onLeave();
        // Keys like Delete and R are canvas shortcuts. Ctrl shortcuts and function keys work everywhere.
        if (!e.ctrlKey && !e.metaKey && !/^F\d/.test(e.key)) e.stopPropagation();
      }}
    >
      <header>
        <span><b>{part.label}</b> {partName(part.type)}</span>
        <button type="button" onClick={onClose} aria-label="Close properties" title="Close (right-click a part to reopen)"><X size={15} /></button>
      </header>
      {/* A new part starts with fresh fields. */}
      <div key={part.id} className="part-inspector-body">
        <LabelField part={part} parts={parts} onEdit={onEdit} />
        {value && <ValueField part={part} property={value} onEdit={onEdit} />}
        {isLed(part.type) && (
          <div role="group" aria-label="Colour">
            <span className="field-name">Colour</span>
            <div className="part-colors">
              {LED_COLORS.map((color) => (
                <button
                  key={color} type="button" aria-label={color} title={color} aria-pressed={ledColor(part) === color}
                  style={{ background: LED_GLOW[color] }}
                  onClick={() => onEdit({ attrs: { color } }, `${part.label}: Colour = ${color}`)}
                />
              ))}
            </div>
          </div>
        )}
        {READINGS[part.type]?.map((r) => <ReadingSlider key={r.attr} part={part} reading={r} onEdit={onEdit} />)}
        <div role="group" aria-label="Rotation">
          <span className="field-name">Rotation</span>
          <div className="part-rotations">
            {ROTATIONS.map((deg) => (
              <button
                key={deg} type="button" aria-pressed={rotation === deg}
                onClick={() => onEdit({ rotation: deg }, `${part.label}: Rotation = ${deg}°`)}
              >
                {deg}°
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
});

type OnEdit = PartInspectorProps['onEdit'];

function LabelField({ part, parts, onEdit }: { part: Part; parts: Part[]; onEdit: OnEdit }) {
  const id = useId();
  /** What is being typed, or null while the field shows the part's label. */
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reset = () => { setDraft(null); setError(null); };
  const commit = () => {
    if (draft === null) return;
    const checked = checkLabel(draft, part, parts);
    if ('error' in checked) { setError(checked.error); return; }
    onEdit({ label: checked.label }, `Renamed ${part.label} to ${checked.label}`);
    reset();
  };
  return (
    <div>
      <label htmlFor={id} className="field-name">Label</label>
      <input
        id={id} type="text" value={draft ?? part.label} maxLength={LABEL_MAX} autoComplete="off" spellCheck={false}
        aria-invalid={error !== null} aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => { setDraft(e.target.value); setError(null); }}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); else if (e.key === 'Escape' && draft !== null) { e.preventDefault(); reset(); } }}
        onBlur={commit}
      />
      {error && <p id={`${id}-error`} role="alert" className="field-error">{error}</p>}
    </div>
  );
}

function ValueField({ part, property, onEdit }: { part: Part; property: ValueProperty; onEdit: OnEdit }) {
  const id = useId();
  const { quantity } = property;
  const saved = splitQuantity(property.read(part), quantity);
  const [draft, setDraft] = useState<{ value: string; unit: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const shown = draft ?? saved;
  const reset = () => { setDraft(null); setError(null); };
  const commit = (next = draft) => {
    if (!next) return;
    const parsed = parseQuantity(next.value, next.unit, quantity);
    if ('error' in parsed) { setDraft(next); setError(parsed.error); return; }
    onEdit(
      { attrs: { [property.attr]: property.save(parsed.value) } },
      `${part.label}: ${quantity.label} = ${formatQuantity(parsed.value, quantity)}`
    );
    reset();
  };
  return (
    <div>
      <label htmlFor={id} className="field-name">{quantity.label}</label>
      <div
        className="part-value"
        // Going from the number to its unit is still the same edit.
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) commit(); }}
        onKeyDown={(e) => { if (e.key === 'Escape' && draft) { e.preventDefault(); reset(); } }}
      >
        <input
          id={id} type="text" inputMode="decimal" data-value-field value={shown.value} autoComplete="off"
          aria-invalid={error !== null} aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => { setDraft({ value: e.target.value, unit: shown.unit }); setError(null); }}
          onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
        />
        {quantity.units.length > 1 ? (
          <select aria-label={`${quantity.label} unit`} value={shown.unit} onChange={(e) => commit({ value: shown.value, unit: Number(e.target.value) })}>
            {quantity.units.map((u, i) => <option key={u.symbol} value={i}>{u.symbol}</option>)}
          </select>
        ) : <span>{quantity.units[0].symbol}</span>}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="field-error">{error}</p>}
      {property.note && <p className="field-note">{property.note}</p>}
    </div>
  );
}

let gestures = 0;

/** Applies while it moves; each drag or key press is one undo step. */
function ReadingSlider({ part, reading: r, onEdit }: { part: Part; reading: Reading; onEdit: OnEdit }) {
  const gesture = useRef(0);
  const nextGesture = () => { gesture.current = ++gestures; };
  const value = numberAttr(part, r.attr, r.defaultValue);
  return (
    <label>
      <span className="field-name"><span>{r.label}</span><output>{value} {r.unit}</output></span>
      <input
        type="range" data-value-field min={r.min} max={r.max} step={r.step} value={value}
        onFocus={nextGesture}
        onPointerDown={nextGesture}
        onKeyUp={nextGesture}
        onChange={(e) => onEdit(
          { attrs: { [r.attr]: e.target.value } }, `${part.label}: ${r.label} = ${e.target.value} ${r.unit}`, `slider-${gesture.current}`
        )}
      />
    </label>
  );
}
