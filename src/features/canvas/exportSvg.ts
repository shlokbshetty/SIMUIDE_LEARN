import type { Part } from '../../project/types';
import { drawnPartBounds } from './pins';

const SVG_NS = 'http://www.w3.org/2000/svg';
/** Space around the circuit. */
const MARGIN = 24;
/** Room for a part's label below it. */
const LABEL_SPACE = 20;
/** Style rules that only matter while the page is in use. */
const PAGE_ONLY = /^(?:--|animation|transition|cursor|pointer-events|user-select|-webkit-|outline|touch-action|will-change)/;

/**
 * The circuit as an SVG file that any program can show.
 * @param canvas the canvas's own SVG, in the page
 */
export function circuitSvg(canvas: SVGSVGElement, parts: Part[]): string {
  const circuit = canvas.querySelector<SVGGElement>('[data-circuit]')!;
  const copy = circuit.cloneNode(true) as SVGGElement;

  // The parts are web components, whose drawings are not part of the page's own markup.
  const holders = [...circuit.querySelectorAll('foreignObject')];
  [...copy.querySelectorAll('foreignObject')].forEach((holder, i) => holder.replaceWith(...drawingsIn(holders[i], `part${i}-`)));
  // Labels get their colour from the page's style sheet.
  const labels = [...circuit.querySelectorAll('.part-label')];
  [...copy.querySelectorAll('.part-label')].forEach((label, i) => label.setAttribute('fill', getComputedStyle(labels[i]).fill));

  copy.querySelectorAll('[data-editing]').forEach((el) => el.remove());
  copy.removeAttribute('transform');
  copy.querySelectorAll('[data-part-id]').forEach((el) => {
    for (const name of ['style', 'class', 'tabindex', 'role', 'aria-roledescription', 'data-part-id']) el.removeAttribute(name);
  });

  const box = bounds(circuit, parts);
  const file = document.createElementNS(SVG_NS, 'svg');
  file.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
  file.setAttribute('width', String(box.w));
  file.setAttribute('height', String(box.h));
  const paper = document.createElementNS(SVG_NS, 'rect');
  for (const [name, value] of Object.entries({ x: box.x, y: box.y, width: box.w, height: box.h })) paper.setAttribute(name, String(value));
  paper.setAttribute('fill', canvas.querySelector('[data-paper]')?.getAttribute('fill') ?? '#ffffff');
  file.append(paper, copy);
  return new XMLSerializer().serializeToString(file);
}

/** The box around every part, label and wire. */
function bounds(circuit: SVGGElement, parts: Part[]) {
  const boxes = parts.map((p) => {
    const b = drawnPartBounds(p);
    return { x: b.x, y: b.y, right: b.x + b.w, bottom: b.y + b.h + LABEL_SPACE };
  });
  const wires = circuit.querySelector<SVGGElement>('[data-wires]')?.getBBox();
  if (wires && wires.width + wires.height > 0) boxes.push({ x: wires.x, y: wires.y, right: wires.x + wires.width, bottom: wires.y + wires.height });
  const x = Math.floor(Math.min(...boxes.map((b) => b.x)) - MARGIN), y = Math.floor(Math.min(...boxes.map((b) => b.y)) - MARGIN);
  return { x, y, w: Math.ceil(Math.max(...boxes.map((b) => b.right)) + MARGIN - x), h: Math.ceil(Math.max(...boxes.map((b) => b.bottom)) + MARGIN - y) };
}

/** What a web component draws, as plain SVG in the coordinates of the element around it. */
function drawingsIn(holder: Element, idPrefix: string): SVGElement[] {
  const root = holder.firstElementChild?.shadowRoot;
  const toHolder = (holder.parentElement as unknown as SVGGraphicsElement).getScreenCTM()?.inverse();
  if (!root || !toHolder) return [];
  const rules = [...root.styleSheets, ...root.adoptedStyleSheets].flatMap((sheet) => [...sheet.cssRules]).filter((r) => r instanceof CSSStyleRule);

  return [...root.querySelectorAll<SVGSVGElement | HTMLCanvasElement>('svg, canvas')].flatMap((el) => {
    const style = getComputedStyle(el);
    if (el.parentElement?.closest('svg') || style.visibility === 'hidden' || style.display === 'none') return [];
    let drawing: SVGElement;
    if (el instanceof HTMLCanvasElement) {
      drawing = document.createElementNS(SVG_NS, 'image');
      drawing.setAttribute('href', el.toDataURL());
    } else {
      drawing = el.cloneNode(true) as SVGSVGElement;
      copyStyles(el, drawing, rules);
      makeIdsUnique(drawing, idPrefix);
    }
    // The middle is the same place however the part is turned; the style has its size before turning and zooming.
    const seen = el.getBoundingClientRect();
    const middle = new DOMPoint(seen.x + seen.width / 2, seen.y + seen.height / 2).matrixTransform(toHolder);
    const width = parseFloat(style.width), height = parseFloat(style.height);
    for (const [name, value] of Object.entries({ x: middle.x - width / 2, y: middle.y - height / 2, width, height })) drawing.setAttribute(name, String(Number(value.toFixed(2))));
    return [drawing];
  });
}

/** Write what the component's style sheet does into the copy, with the values it has now. */
function copyStyles(from: Element, to: Element, rules: CSSStyleRule[]): void {
  const copies = [to, ...to.querySelectorAll<SVGElement>('*')] as SVGElement[];
  [from, ...from.querySelectorAll<SVGElement>('*')].forEach((el, i) => {
    const styles = rules.filter((r) => el.matches(r.selectorText)).map((r) => r.style);
    const own = (el as SVGElement).style;
    if (own.cssText.includes('var(')) styles.push(own);
    const names = new Set(styles.flatMap((s) => [...s]).filter((name) => !PAGE_ONLY.test(name)));
    if (names.has('transform')) names.add('transform-origin').add('transform-box');
    const now = names.size > 0 ? getComputedStyle(el) : null;
    for (const name of names) copies[i].style.setProperty(name, now!.getPropertyValue(name));
  });
}

/** Two parts of one type use the same ids, for example for their gradients. */
function makeIdsUnique(root: Element, prefix: string): void {
  const all = [root, ...root.querySelectorAll('*')];
  const ids = new Set(all.map((el) => el.id).filter(Boolean));
  const rename = (id: string, whole: string, renamed: string) => (ids.has(id) ? renamed : whole);
  for (const el of all) {
    for (const { name, value } of [...el.attributes]) {
      const next = name === 'id' ? prefix + value
        : /^(?:xlink:)?href$/.test(name) && value.startsWith('#') ? rename(value.slice(1), value, `#${prefix}${value.slice(1)}`)
          : value.replace(/url\(\s*["']?#([^"')]+)["']?\s*\)/g, (whole, id: string) => rename(id, whole, `url(#${prefix}${id})`));
      if (next !== value) el.setAttribute(name, next);
    }
  }
}
