import type { Part, Wire } from '../project/types';
import { PART_DEFS } from './parts';

/** A node is one pin of one part: "partId:pin". */
export const nodeKey = (partId: string, pin: string) => `${partId}:${pin}`;

/**
 * Which pins are connected by wires and by the parts themselves (breadboard
 * strips, a button's legs). Rebuilt only when parts or wires change; runtime
 * connections such as a pressed button are elements in the solver instead.
 */
export class Netlist {
  private parent = new Map<string, string>();
  private netIndex = new Map<string, number>();
  /** Number of nets. */
  readonly size: number;

  constructor(parts: Part[], wires: Wire[]) {
    const supported = new Map(parts.filter((p) => PART_DEFS.has(p.type)).map((p) => [p.id, p]));
    for (const part of supported.values()) {
      const def = PART_DEFS.get(part.type)!;
      for (const pin of def.pins) this.add(nodeKey(part.id, pin));
      for (const group of def.links) {
        for (let i = 1; i < group.length; i++) this.union(nodeKey(part.id, group[0]), nodeKey(part.id, group[i]));
      }
    }
    for (const w of wires) {
      // Wires to parts the engine doesn't support carry nothing.
      if (!supported.has(w.from.partId) || !supported.has(w.to.partId)) continue;
      this.union(nodeKey(w.from.partId, w.from.pin), nodeKey(w.to.partId, w.to.pin));
    }
    let n = 0;
    for (const key of this.parent.keys()) {
      const root = this.find(key);
      if (!this.netIndex.has(root)) this.netIndex.set(root, n++);
    }
    for (const key of this.parent.keys()) this.netIndex.set(key, this.netIndex.get(this.find(key))!);
    this.size = n;
  }

  /** The net a pin belongs to, or -1 if the pin is unknown. */
  net(partId: string, pin: string): number {
    return this.netIndex.get(nodeKey(partId, pin)) ?? -1;
  }

  connected(a: [string, string], b: [string, string]): boolean {
    const na = this.net(...a);
    return na >= 0 && na === this.net(...b);
  }

  /** Every node key on a net. */
  members(net: number): string[] {
    const out: string[] = [];
    for (const key of this.parent.keys()) if (this.netIndex.get(key) === net) out.push(key);
    return out;
  }

  private add(key: string) {
    if (!this.parent.has(key)) this.parent.set(key, key);
  }

  private find(key: string): string {
    this.add(key);
    let root = key;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    let k = key;
    while (k !== root) {
      const next = this.parent.get(k)!;
      this.parent.set(k, root);
      k = next;
    }
    return root;
  }

  private union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}
