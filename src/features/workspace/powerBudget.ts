import { SUPPLY_MAX_AMPS, type Diagnostic, type SupplyCurrent } from '../../sim/engine';

export type PowerLevel = 'ok' | 'warning' | 'error';

/** Warn from 80% of the limit. */
const WARN_AMPS = SUPPLY_MAX_AMPS * 0.8;

export interface PowerReading {
  board: string;
  /** Null when the circuit has no battery. */
  battery: string | null;
  level: PowerLevel;
  /** What is wrong, in a few words. */
  alert: string | null;
}

export function formatAmps(amps: number): string {
  const mA = Math.round(amps * 1000);
  return mA < 1000 ? `${mA} mA` : `${(amps).toFixed(1)} A`;
}

/** The status bar's readout for a supply current and the faults present now. */
export function readPower({ boardAmps, batteryAmps }: SupplyCurrent, faults: Diagnostic[]): PowerReading {
  const boardMa = Math.round(boardAmps * 1000);
  const limitMa = SUPPLY_MAX_AMPS * 1000;
  const board = boardMa < 1000 ? `${boardMa} / ${limitMa} mA` : `${formatAmps(boardAmps)} / ${limitMa} mA`;
  const battery = batteryAmps === null ? null : formatAmps(batteryAmps);

  const pin = faults.find((f) => f.key.startsWith('pin-overload-'))?.pin;
  if (faults.some((f) => f.key.startsWith('short-'))) return { board, battery, level: 'error', alert: 'Short circuit' };
  if (pin) return { board, battery, level: 'error', alert: `Pin ${pin} over 40 mA` };
  if (boardMa > limitMa) return { board, battery, level: 'error', alert: 'Over USB limit' };
  if (boardMa >= WARN_AMPS * 1000) return { board, battery, level: 'warning', alert: 'Near USB limit' };
  return { board, battery, level: 'ok', alert: null };
}
