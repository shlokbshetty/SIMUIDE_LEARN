import type { Part, PinRef, Wire } from '../project/types';
import { Atmega328p, CPU_HZ } from './avr';
import { LogicCapture, measure } from './logicCapture';
import { Netlist } from './netlist';
import type { LcdView } from './devices';
import { isSupportedPart, PART_DEFS, POWER_PINS, sensorActive, UNO_DIGITAL, UNO_IO, type McuPinMode } from './parts';
import { Peripherals, type OledView } from './peripherals';
import { solve, type NetElement, type Solution } from './solver';

export interface Diagnostic {
  level: 'error' | 'warning' | 'info';
  message: string;
  partId?: string;
  /** The pin at fault, when it is one pin rather than the whole part. */
  pin?: string;
  /** Same problem, same key: shown once. */
  key: string;
}

/** Current drawn from the supplies, in amps. */
export interface SupplyCurrent {
  /** From the board: its 5V and 3.3V pins and any I/O pin sourcing current. */
  boardAmps: number;
  /** From batteries, or null when the circuit has none. */
  batteryAmps: number | null;
}

/** What the canvas should show this frame. */
export interface SimView {
  /** LED brightness, 0–1. */
  leds: Record<string, number>;
  /** Servo horn angle in degrees. */
  servos: Record<string, number>;
  /** Buzzer tone in Hz, 0 when silent. */
  buzzers: Record<string, number>;
  /** Brightness of each LED in parts that have several, by segment name. */
  segments: Record<string, Record<string, number>>;
  /** NeoPixel colours as 0xRRGGBB. */
  pixels: Record<string, number[]>;
  lcds: Record<string, LcdView>;
  oleds: Record<string, OledView>;
  /** Power and signal LEDs on sensor modules. */
  modules: Record<string, { power: boolean; active: boolean }>;
  /** Onboard Arduino Uno indicator LEDs. */
  unos: Record<string, { power: boolean; l: boolean; tx: boolean; rx: boolean }>;
  power: SupplyCurrent;
  /** Shorts and overloads present now, unlike `diagnostics`, which keeps every problem since the last edit. */
  faults: Diagnostic[];
}

export const EMPTY_VIEW: SimView = {
  leds: {}, servos: {}, buzzers: {}, segments: {}, pixels: {}, lcds: {}, oleds: {}, modules: {}, unos: {},
  power: { boardAmps: 0, batteryAmps: null }, faults: [],
};

export const FRAME_CYCLES = Math.round(CPU_HZ / 60);
const LED_LIT_AMPS = 0.001;
const LED_FULL_AMPS = 0.01;
const LED_MAX_AMPS = 0.03;
const PIN_MAX_AMPS = 0.04;
export const SUPPLY_MAX_AMPS = 0.5;
/** How long a fault stays shown after it was last seen, so one on a PWM pin doesn't flicker. */
const FAULT_HOLD_CYCLES = CPU_HZ * 0.5;
/** Most resistance per element that still counts as connected, like a meter's continuity beep. */
const CONTINUITY_MAX_OHMS = 1;
/** A multimeter averages signals from this frequency up; it can follow slower ones. */
const METER_AVERAGE_HZ = 20;
const INPUT_HIGH_V = 3.0;
const INPUT_LOW_V = 1.5;
const SERVO_MIN_V = 4.5;
const SERVO_MIN_US = 544;
const SERVO_MAX_US = 2400;
const SETTLE_CYCLES = CPU_HZ * 0.1;

interface PinStats {
  high: boolean;
  lastEdge: number;
  highCycles: number;
  edges: number;
  riseAt: number;
  pulseUs: number | null;
  pulseAt: number;
}

const brightnessOf = (amps: number) => (amps > LED_LIT_AMPS ? Math.min(amps / LED_FULL_AMPS, 1) : 0);
const pct = (amps: number) => `${Math.round(Math.abs(amps) * 1000)} mA`;

/** Whether two wire lists join the same pins. Colours and bends make no electrical difference. */
const sameEnds = (a: Wire[], b: Wire[]) => a === b || (a.length === b.length && a.every((w, i) => {
  const v = b[i];
  return w === v || (w.from.partId === v.from.partId && w.from.pin === v.from.pin && w.to.partId === v.to.partId && w.to.pin === v.to.pin);
}));

/**
 * The wiring engine: the netlist and DC solver around a simulated ATmega328P.
 * Pure TypeScript with no DOM, so it runs in tests as it does in the browser.
 */
export class SimEngine {
  private parts: Part[] = [];
  private wires: Wire[] = [];
  private netlist!: Netlist;
  private uno: Part | undefined;
  /** Runtime inputs by "partId", or "partId:channel" for parts with several. */
  private readonly inputs = new Map<string, number>();
  private readonly peripherals: Peripherals | null = null;
  private lastSolution: Solution | null = null;
  private readonly mcu: Atmega328p | null;
  private readonly stats = new Map<string, PinStats>();
  private readonly inputLevel = new Map<string, boolean>();
  private readonly servoAngle = new Map<string, number>();
  /** Problems seen while running. Those checked again on every frame are kept apart, so that an edit can clear them. */
  private readonly problems = new Map<string, Diagnostic>();
  private readonly frameProblems = new Map<string, Diagnostic>();
  /** Faults seen lately by part and key, with when each was last seen. */
  private readonly liveFaults = new Map<string, { fault: Diagnostic; seenAt: number }>();
  /** Simulated time in cycles; it also advances without a sketch. */
  private elapsed = 0;
  private frameStart = 0;
  private lastTxCycle = -Infinity;
  private lastRxCycle = -Infinity;

  /** Digital pin history for the Logic Analyzer. */
  readonly logic = new LogicCapture();

  onSerial?: (char: string) => void;

  constructor(parts: Part[], wires: Wire[], hex: string | null) {
    this.setCircuit(parts, wires);
    this.mcu = hex ? new Atmega328p(hex) : null;
    if (this.mcu) {
      this.mcu.onSerial = (c) => {
        this.lastTxCycle = this.mcu!.cycles;
        this.onSerial?.(c);
      };
      this.mcu.onPinEdge = (pin, high, cycle) => this.recordEdge(pin, high, cycle);
      this.mcu.onPinLevel = (pin, high, cycle) => this.logic.record(pin, high, cycle);
      for (const pin of UNO_IO) {
        this.stats.set(pin, { high: false, lastEdge: 0, highCycles: 0, edges: 0, riseAt: 0, pulseUs: null, pulseAt: 0 });
      }
    }
    this.refreshInputs();
    if (this.mcu) {
      this.peripherals = new Peripherals({
        mcu: this.mcu,
        net: (id, pin) => this.netlist.net(id, pin),
        unoNet: (pin) => this.unoNet(pin),
        setChannel: (id, name, value) => this.applyInput(id, value, name),
        refresh: () => this.refreshInputs(),
        hasPower: (p) => this.hasPower(p),
        warn: (key, message, partId) => this.report('warning', key, message, partId),
      });
      this.peripherals.setCircuit(this.parts);
    }
  }

  /** Swap in an edited circuit while running. */
  setCircuit(parts: Part[], wires: Wire[]): void {
    const before = this.parts;
    const sameWiring = this.netlist !== undefined && sameEnds(wires, this.wires);
    this.parts = parts.filter((p) => isSupportedPart(p.type));
    this.uno = this.parts.find((p) => p.type === 'arduino-uno');
    this.lastSolution = null;
    // The next frame finds those that are still there.
    this.frameProblems.clear();
    if (sameWiring && this.parts.length === before.length
      && this.parts.every((p, i) => p.id === before[i].id && p.type === before[i].type)) {
      // Only values changed. Transfers that are under way carry on.
      this.peripherals?.updateParts(this.parts);
      return;
    }
    this.wires = wires;
    this.netlist = new Netlist(this.parts, wires);
    this.liveFaults.clear();
    this.problems.clear();
    this.peripherals?.setCircuit(this.parts);
  }

  /** A button press (1/0), a potentiometer position (0–1), or a named input of a part with several. */
  setInput(partId: string, value: number, channel = ''): void {
    if (this.peripherals?.act(partId, channel, value)) return;
    this.applyInput(partId, value, channel);
  }

  private applyInput(partId: string, value: number, channel: string): void {
    this.inputs.set(channel ? `${partId}:${channel}` : partId, value);
    this.refreshInputs();
  }

  /** Speed the sketch set with Serial.begin(), or null while Serial is off. */
  get serialBaud(): number | null {
    return this.mcu?.serialBaud ?? null;
  }

  /** Speed the Serial Monitor listens and sends at. */
  setMonitorBaud(baud: number): void {
    if (this.mcu) this.mcu.monitorBaud = baud;
  }

  sendSerial(bytes: Iterable<number>): void {
    this.mcu?.sendSerial(bytes);
  }

  get diagnostics(): Diagnostic[] {
    return [...this.frameProblems.values(), ...this.problems.values()];
  }

  /** Probe the latest solved voltage and floating state of a part pin (for virtual multimeter). */
  probeNetVoltage(partId: string, pin: string): { voltage: number; floating: boolean } | null {
    const net = this.netlist.net(partId, pin);
    if (net < 0) return null;
    const sol = this.lastSolution ?? this.solveWith(new Map()).sol;
    return {
      voltage: sol.voltage[net] ?? 0,
      floating: Boolean(sol.floating[net]),
    };
  }

  /**
   * What a multimeter shows for a pin. It is too slow to follow PWM or a tone,
   * so an output that toggles that fast counts with the average of its levels.
   */
  meterVoltage(partId: string, pin: string): { voltage: number; floating: boolean } | null {
    const now = this.probeNetVoltage(partId, pin);
    if (!now || !this.mcu) return now;
    const net = this.netlist.net(partId, pin);
    let { voltage } = now;
    for (const output of UNO_DIGITAL) {
      const mode = this.mcu.mode(output);
      if (mode !== 'high' && mode !== 'low') continue;
      const signal = measure(this.logic.trace(output)!, this.logic.now);
      if (!signal || signal.hz < METER_AVERAGE_HZ) continue;
      const at = (level: McuPinMode) => this.solveWith(new Map([[output, level]])).sol.voltage[net] ?? 0;
      voltage += signal.duty * at('high') + (1 - signal.duty) * at('low') - now.voltage;
    }
    return { voltage, floating: now.floating };
  }

  /** Every pin joined to this one by wires or inside a part, as "partId:pin". */
  connectedPins(partId: string, pin: string): string[] {
    const net = this.netlist.net(partId, pin);
    return net < 0 ? [] : this.netlist.members(net);
  }

  /** What the sketch is doing with an Uno pin now. Without a sketch every pin is an input. */
  pinMode(pin: string): McuPinMode {
    return this.mcuMode(pin, new Map());
  }

  /**
   * Whether two pins are joined by wires, a part's internal links or closed
   * contacts. Equal voltages alone don't count: two LOW outputs both read 0 V.
   */
  hasContinuity(a: PinRef, b: PinRef): boolean {
    const from = this.netlist.net(a.partId, a.pin);
    const to = this.netlist.net(b.partId, b.pin);
    if (from < 0 || to < 0) return false;
    if (from === to) return true;

    const joins = this.elementsWith(new Map())
      .filter((e) => e.el.kind === 'R' && e.el.ohms <= CONTINUITY_MAX_OHMS)
      .map((e) => e.nets);
    const reached = new Set([from]);
    // A Set also visits what is added to it during the loop.
    for (const net of reached) {
      for (const [p, q] of joins) {
        if (p === net) reached.add(q);
        else if (q === net) reached.add(p);
      }
    }
    return reached.has(to);
  }

  /** Run one frame of CPU time, then update the circuit. */
  step(cycles = FRAME_CYCLES): SimView {
    if (this.mcu) {
      this.frameStart = this.mcu.cycles;
      for (const s of this.stats.values()) { s.highCycles = 0; s.edges = 0; s.lastEdge = this.frameStart; }
      this.mcu.run(cycles);
      const end = this.mcu.cycles;
      for (const s of this.stats.values()) if (s.high) s.highCycles += end - s.lastEdge;
    }
    const frame = this.mcu ? this.mcu.cycles - this.frameStart : cycles;
    this.elapsed += frame;
    const snapshot = this.solveWith(new Map());
    this.writeInputs(snapshot);
    if (this.mcu) this.logic.advance(this.mcu.cycles);
    this.checkDynamic(snapshot);
    return this.view(snapshot, frame);
  }

  // ── Building and solving ─────────────────────────────────────────────────

  private mcuMode(pin: string, overrides: Map<string, McuPinMode>): McuPinMode {
    return overrides.get(pin) ?? this.mcu?.mode(pin) ?? 'input';
  }

  private elementsWith(overrides: Map<string, McuPinMode>, relayState?: Map<string, boolean>): NetElement[] {
    const out: NetElement[] = [];
    for (const part of this.parts) {
      // Only the first Uno is simulated.
      if (part.type === 'arduino-uno' && part !== this.uno) continue;
      const def = PART_DEFS.get(part.type)!;
      const els = def.elements({
        part,
        input: this.inputs.get(part.id) ?? 0,
        channel: (name, fallback = 0) => {
          if (part.type === 'relay' && name === 'energized' && relayState?.has(part.id)) {
            return relayState.get(part.id) ? 1 : 0;
          }
          return this.inputs.get(`${part.id}:${name}`) ?? fallback;
        },
        mcuPin: (pin) => this.mcuMode(pin, overrides),
      });
      for (const el of els) {
        const pins = el.kind === 'R' ? [el.a, el.b] : el.kind === 'LED' ? [el.anode, el.cathode] : [el.pin];
        out.push({ partId: part.id, el, nets: pins.map((pin) => this.netlist.net(part.id, pin)) });
      }
    }
    return out;
  }

  private hasPowerOn(sol: Solution, part: Part): boolean {
    const pins = POWER_PINS[part.type];
    if (!pins) return true;
    const gnd = this.netlist.net(part.id, pins.gnd);
    if (gnd < 0 || sol.floating[gnd]) return false;
    return pins.vcc.some((pin) => {
      const vcc = this.netlist.net(part.id, pin);
      return vcc >= 0 && !sol.floating[vcc] && sol.voltage[vcc] - sol.voltage[gnd] >= pins.volts;
    });
  }

  private solveWith(overrides: Map<string, McuPinMode>): { sol: Solution; els: NetElement[] } {
    const relays = this.parts.filter((p) => p.type === 'relay');
    const relayState = new Map<string, boolean>();
    for (const r of relays) relayState.set(r.id, (this.inputs.get(`${r.id}:energized`) ?? 0) > 0);

    let els = this.elementsWith(overrides, relayState);
    let sol = solve(this.netlist.size, els);

    if (relays.length > 0) {
      let changed = false;
      for (const r of relays) {
        const inNet = this.netlist.net(r.id, 'IN');
        const gndNet = this.netlist.net(r.id, 'GND');
        const energized = this.hasPowerOn(sol, r)
          && inNet >= 0 && gndNet >= 0
          && !sol.floating[inNet] && !sol.floating[gndNet]
          && sol.voltage[inNet] - sol.voltage[gndNet] >= 2.5;
        if (energized !== relayState.get(r.id)) {
          relayState.set(r.id, energized);
          changed = true;
        }
      }
      if (changed) {
        els = this.elementsWith(overrides, relayState);
        sol = solve(this.netlist.size, els);
      }
      if (overrides.size === 0) {
        for (const [id, energized] of relayState.entries()) {
          this.inputs.set(`${id}:energized`, energized ? 1 : 0);
        }
      }
    }

    if (overrides.size === 0) this.lastSolution = sol;
    return { sol, els };
  }

  /** Whether a part's supply pins have enough voltage between them. */
  private hasPower(part: Part): boolean {
    const sol = this.lastSolution ?? this.solveWith(new Map()).sol;
    return this.hasPowerOn(sol, part);
  }

  private unoNet(pin: string): number {
    return this.uno ? this.netlist.net(this.uno.id, pin) : -1;
  }

  /** Is anything other than the Uno pin itself on this pin's net? */
  private pinIsWired(pin: string): boolean {
    const net = this.unoNet(pin);
    return net >= 0 && this.netlist.members(net).some((k) => !k.startsWith(`${this.uno!.id}:`));
  }

  private refreshInputs(): void {
    if (!this.mcu) return;
    this.writeInputs(this.solveWith(new Map()));
  }

  /** Feed the circuit's voltages back into the chip's input pins and ADC. */
  private writeInputs({ sol }: { sol: Solution }): void {
    if (!this.mcu || !this.uno) return;
    for (const pin of UNO_IO) {
      const net = this.unoNet(pin);
      const v = net >= 0 ? sol.voltage[net] : 0;
      if (pin.startsWith('A')) this.mcu.setAnalog(pin, Math.max(0, Math.min(5, v)));
      const mode = this.mcu.mode(pin);
      if (mode !== 'input' && mode !== 'pullup') continue;
      const prev = this.inputLevel.get(pin) ?? mode === 'pullup';
      const level = v > INPUT_HIGH_V ? true : v < INPUT_LOW_V ? false : prev;
      if (level !== this.inputLevel.get(pin)) {
        this.inputLevel.set(pin, level);
        this.mcu.setInput(pin, level);
      }
      // Every pin starts as an input until setup() runs, so give the sketch a moment first.
      const settled = this.mcu.cycles > SETTLE_CYCLES;
      if (settled && mode === 'input' && net >= 0 && sol.floating[net] && this.pinIsWired(pin)) {
        const key = `pin-floating-${pin}`;
        this.frameProblems.set(key, { level: 'warning', key,
          message: `Pin ${pin} is an input with nothing pulling it high or low, so its reading is random. Use INPUT_PULLUP or add a pull-down resistor.` });
      }
    }
  }

  private recordEdge(pin: string, high: boolean, cycle: number): void {
    const s = this.stats.get(pin);
    if (!s) return;
    if (s.high) s.highCycles += cycle - s.lastEdge;
    s.lastEdge = cycle;
    s.high = high;
    s.edges++;
    if (high) s.riseAt = cycle;
    else if (s.riseAt) {
      s.pulseUs = ((cycle - s.riseAt) / CPU_HZ) * 1e6;
      s.pulseAt = cycle;
    }
  }

  // ── What the canvas shows ────────────────────────────────────────────────

  private view(snapshot: { sol: Solution; els: NetElement[] }, frame: number): SimView {
    const leds: Record<string, number> = {};
    const servos: Record<string, number> = {};
    const buzzers: Record<string, number> = {};
    const segments: SimView['segments'] = {};
    const modules: SimView['modules'] = {};
    const unos: SimView['unos'] = {};
    const v = (net: number) => (net >= 0 ? snapshot.sol.voltage[net] : 0);

    // Pins that changed during the frame (PWM, tone, or a blink edge).
    const toggling = [...this.stats.entries()]
      .map(([pin, s]) => ({ pin, duty: frame > 0 ? s.highCycles / frame : 0, edges: s.edges }))
      .filter((t) => t.edges > 0 && t.duty > 0 && t.duty < 1);
    const perPin = toggling.map((t) => ({
      ...t,
      hi: this.solveWith(new Map([[t.pin, 'high' as McuPinMode]])),
      lo: this.solveWith(new Map([[t.pin, 'low' as McuPinMode]])),
    }));

    snapshot.els.forEach((e, i) => {
      if (e.el.kind !== 'LED') return;
      let b = brightnessOf(snapshot.sol.current[i]);
      // Follow the pin that matters most to this LED: pins that share a resistor affect each other a little.
      let most = 1e-5;
      for (const t of perPin) {
        const hi = t.hi.sol.current[i], lo = t.lo.sol.current[i];
        if (Math.abs(hi - lo) > most) {
          most = Math.abs(hi - lo);
          b = t.duty * brightnessOf(hi) + (1 - t.duty) * brightnessOf(lo);
        }
      }
      if (e.el.segment) (segments[e.partId] ??= {})[e.el.segment] = b;
      else leds[e.partId] = b;
    });

    // The current now, corrected for each toggling pin's average over the frame.
    const power = supplyCurrent(snapshot);
    const average = (amps: (c: SupplyCurrent) => number) => Math.max(0, perPin.reduce(
      (sum, t) => sum + t.duty * amps(supplyCurrent(t.hi)) + (1 - t.duty) * amps(supplyCurrent(t.lo)) - amps(power),
      amps(power),
    ));
    const averagePower: SupplyCurrent = {
      boardAmps: average((c) => c.boardAmps),
      batteryAmps: power.batteryAmps === null ? null : average((c) => c.batteryAmps ?? 0),
    };

    for (const part of this.parts) {
      if (part.type in POWER_PINS) {
        const power = this.hasPower(part);
        const active = part.type === 'relay'
          ? power && (this.inputs.get(`${part.id}:energized`) ?? 0) > 0
          : power && sensorActive(part);
        modules[part.id] = { power, active };
      }
      if (part.type === 'servo') {
        const powered = v(this.netlist.net(part.id, 'V+')) - v(this.netlist.net(part.id, 'GND')) >= SERVO_MIN_V
          && !snapshot.sol.floating[this.netlist.net(part.id, 'GND')];
        const pin = this.drivingPin(part.id, ['PWM']);
        const s = pin ? this.stats.get(pin) : undefined;
        const recent = s?.pulseUs != null && this.mcu && this.mcu.cycles - s.pulseAt < CPU_HZ / 10;
        if (powered && recent && s?.pulseUs != null) {
          const t = (s.pulseUs - SERVO_MIN_US) / (SERVO_MAX_US - SERVO_MIN_US);
          this.servoAngle.set(part.id, Math.round(Math.min(1, Math.max(0, t)) * 180));
        }
        servos[part.id] = this.servoAngle.get(part.id) ?? 90;
      } else if (part.type === 'buzzer') {
        const pin = this.drivingPin(part.id, ['1', '2']);
        const s = pin ? this.stats.get(pin) : undefined;
        const across = Math.abs(v(this.netlist.net(part.id, '1')) - v(this.netlist.net(part.id, '2')));
        const hz = s && s.edges >= 2 ? Math.round(s.edges / 2 / (frame / CPU_HZ)) : 0;
        buzzers[part.id] = hz > 20 && this.buzzerCanSound(part.id, pin!) ? hz : across > 3 ? 2000 : 0;
      }
    }
    if (this.uno) {
      const s13 = this.stats.get('13');
      const p13Duty = s13 && frame > 0 ? s13.highCycles / frame : 0;
      const p13V = v(this.unoNet('13'));
      const l = this.mcu
        ? this.mcu.mode('13') === 'high' || p13Duty >= 0.05 || p13V > 2.5
        : p13V > 2.5;
      const tx = this.mcu !== null && this.mcu.cycles - this.lastTxCycle < CPU_HZ * 0.08;
      const rx = this.mcu !== null && this.mcu.cycles - this.lastRxCycle < CPU_HZ * 0.08;
      unos[this.uno.id] = { power: true, l, tx, rx };
    }
    const displays = this.peripherals?.view() ?? { pixels: {}, lcds: {}, oleds: {} };
    return { leds, servos, buzzers, segments, modules, unos, power: averagePower, faults: this.currentFaults(), ...displays };
  }

  /** Uno pin wired straight to one of these pins of a part, if any. */
  private drivingPin(partId: string, pins: string[]): string | undefined {
    for (const pin of pins) {
      const net = this.netlist.net(partId, pin);
      const found = UNO_IO.find((p) => net >= 0 && this.unoNet(p) === net);
      if (found) return found;
    }
    return undefined;
  }

  /** A toggling pin only sounds the buzzer if the buzzer's other side goes somewhere. */
  private buzzerCanSound(partId: string, pin: string): boolean {
    const driven = this.unoNet(pin);
    const other = ['1', '2'].map((p) => this.netlist.net(partId, p)).find((n) => n !== driven);
    if (other === undefined || other < 0) return false;
    const { sol } = this.solveWith(new Map([[pin, 'low' as McuPinMode]]));
    return !sol.floating[other];
  }

  // ── Problems ─────────────────────────────────────────────────────────────

  private report(level: Diagnostic['level'], key: string, message: string, partId?: string): void {
    if (!this.problems.has(key)) this.problems.set(key, { level, key, message, partId });
  }

  private checkDynamic({ sol, els }: { sol: Solution; els: NetElement[] }): void {
    for (const d of electricalProblems(this.parts, sol, els, (n) => sol.voltage[n] ?? 0)) {
      if (!this.frameProblems.has(d.key)) this.frameProblems.set(d.key, d);
      // A reversed LED is only a note: nothing is overloaded.
      if (d.level !== 'info') this.liveFaults.set(`${d.partId}|${d.key}`, { fault: d, seenAt: this.elapsed });
    }
  }

  private currentFaults(): Diagnostic[] {
    for (const [id, { seenAt }] of this.liveFaults) {
      if (this.elapsed - seenAt > FAULT_HOLD_CYCLES) this.liveFaults.delete(id);
    }
    return [...this.liveFaults.values()].map((f) => f.fault);
  }
}

/**
 * Current flowing out of the supplies. What a LOW pin or GND takes in already
 * left through one of them, so only outgoing current counts.
 */
function supplyCurrent({ sol, els }: { sol: Solution; els: NetElement[] }): SupplyCurrent {
  let boardAmps = 0;
  let batteryAmps: number | null = null;
  els.forEach((e, i) => {
    if (e.el.kind !== 'V') return;
    const amps = Math.max(0, sol.current[i]);
    const { source } = e.el;
    if (source.kind === 'supply' && source.name.startsWith('Battery')) batteryAmps = (batteryAmps ?? 0) + amps;
    else boardAmps += amps;
  });
  return { boardAmps, batteryAmps };
}

/** Shorts, overloaded pins, and LEDs without resistors or the wrong way round. */
function electricalProblems(parts: Part[], sol: Solution, els: NetElement[], v: (net: number) => number): Diagnostic[] {
  const out: Diagnostic[] = [];
  const label = (id: string) => parts.find((p) => p.id === id)?.label ?? 'A part';
  els.forEach((e, i) => {
    const amps = sol.current[i];
    if (e.el.kind === 'V' && e.el.source.kind === 'mcu' && Math.abs(amps) > PIN_MAX_AMPS) {
      out.push({ level: 'error', key: `pin-overload-${e.el.source.pin}`, partId: e.partId, pin: e.el.pin,
        message: `Pin ${e.el.source.pin} is carrying ${pct(amps)}, more than the 40 mA a pin can take. Check for a short or a missing resistor.` });
    }
    if (e.el.kind === 'V' && e.el.source.kind === 'supply' && Math.abs(amps) > SUPPLY_MAX_AMPS) {
      out.push({ level: 'error', key: `short-${e.el.source.name}`, partId: e.partId, pin: e.el.pin,
        message: `${e.el.source.name} is shorted: ${pct(amps)} is flowing. Look for a wire from 5V or 3.3V straight to GND.` });
    }
    if (e.el.kind === 'LED') {
      if (amps > LED_MAX_AMPS) {
        out.push({ level: 'warning', key: `led-current-${e.partId}`, partId: e.partId,
          message: `${label(e.partId)} has ${pct(amps)} through it, which would burn out a real LED. Add a resistor (220 Ω is typical) in series.` });
      }
      if (v(e.nets[1]) - v(e.nets[0]) > 2) {
        out.push({ level: 'info', key: `led-reversed-${e.partId}`, partId: e.partId,
          message: `${label(e.partId)} looks the wrong way round: its cathode (C, short leg) is at a higher voltage than its anode (A).` });
      }
    }
  });
  return out;
}

/** Shorts and overloads in the wiring itself, with every Uno pin as an input. */
export function findWiringFaults(parts: Part[], wires: Wire[]): Diagnostic[] {
  if (!parts.some((p) => p.type === 'arduino-uno')) return [];
  return new SimEngine(parts, wires, null).step(1).faults;
}

/**
 * Checks before a run. Errors stop the simulation from starting; warnings and
 * info are shown in Problems.
 */
export function checkCircuit(parts: Part[], wires: Wire[]): Diagnostic[] {
  const out: Diagnostic[] = [];
  const unsupported = parts.filter((p) => !isSupportedPart(p.type));
  for (const p of unsupported) {
    out.push({ level: 'info', key: `unsupported-${p.id}`, partId: p.id,
      message: `${p.label} (${p.type}) isn't supported yet, so it is left out of the simulation.` });
  }
  const unos = parts.filter((p) => p.type === 'arduino-uno');
  if (unos.length === 0) {
    out.push({ level: 'error', key: 'no-uno', message: 'Add an Arduino Uno: it runs the sketch and powers the circuit.' });
  } else if (unos.length > 1) {
    out.push({ level: 'warning', key: 'many-unos', message: `Only ${unos[0].label} is simulated; the other boards are left out.` });
  }
  const wired = new Set(wires.flatMap((w) => [w.from.partId, w.to.partId]));
  for (const p of parts) {
    if (!isSupportedPart(p.type) || p.type === 'arduino-uno' || p.type.startsWith('breadboard')) continue;
    if (!wired.has(p.id)) {
      out.push({ level: 'warning', key: `unconnected-${p.id}`, partId: p.id, message: `${p.label} isn't connected to anything.` });
    }
  }
  // Solve once with every pin as an input: what's left is the wiring itself.
  if (unos.length > 0) {
    const engine = new SimEngine(parts, wires, null);
    engine.step(1);
    out.push(...engine.diagnostics);
  }
  const order = { error: 0, warning: 1, info: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}

