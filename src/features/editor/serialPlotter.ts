export interface PlotSeries {
  name: string;
  color: string;
  values: number[];
}

export interface PlotData {
  series: PlotSeries[];
  min: number;
  max: number;
}

const SERIES_COLORS = [
  '#c84b14',
  '#2563eb',
  '#16a34a',
  '#9333ea',
  '#ca8a04',
  '#0891b2',
];

const LABELED_RE = /^([A-Za-z_][\w-]*)\s*[:=]\s*([-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)$/;
const NUMBER_RE = /^[-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?$/;

/**
 * Parse a single Serial output line into named numeric samples.
 * Supports:
 * - Single numbers: `"512"` → `{ ch1: 512 }`
 * - Delimited numbers: `"120, 450"` or `"120\t450"` or `"120 450"` → `{ ch1: 120, ch2: 450 }`
 * - Labeled pairs: `"temp:24.5, hum:60"` or `"x=1.2 y=3.4"` → `{ temp: 24.5, hum: 60 }`
 * Returns `null` for non-numeric text lines.
 */
export function parseSerialLine(line: string): Record<string, number> | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length === 0) return null;

  const sample: Record<string, number> = {};
  let channel = 1;
  for (const token of tokens) {
    const labeled = LABELED_RE.exec(token);
    if (labeled) {
      const value = Number(labeled[2]);
      if (!Number.isFinite(value)) return null;
      sample[labeled[1]] = value;
      continue;
    }
    if (NUMBER_RE.test(token)) {
      const value = Number(token);
      if (!Number.isFinite(value)) return null;
      sample[`ch${channel++}`] = value;
      continue;
    }
    return null;
  }

  return Object.keys(sample).length > 0 ? sample : null;
}

/**
 * Convert received Serial Monitor entries into aligned plot series capped at `maxPoints`.
 */
export function extractPlotSeries(
  entries: ReadonlyArray<{ type: string; text: string }>,
  maxPoints = 120
): PlotData {
  const names: string[] = [];
  const rows: Record<string, number>[] = [];

  for (const entry of entries) {
    if (entry.type === 'sent') continue;
    const lines = entry.text.split(/\r?\n/);
    for (const line of lines) {
      const parsed = parseSerialLine(line);
      if (!parsed) continue;
      for (const key of Object.keys(parsed)) {
        if (!names.includes(key)) names.push(key);
      }
      rows.push(parsed);
    }
  }

  const recent = rows.slice(-Math.max(1, maxPoints));
  if (recent.length === 0 || names.length === 0) {
    return { series: [], min: 0, max: 1 };
  }

  let min = Infinity;
  let max = -Infinity;
  const series: PlotSeries[] = names.map((name, idx) => {
    const values = recent.map((row) => {
      const val = row[name];
      if (typeof val === 'number' && Number.isFinite(val)) {
        if (val < min) min = val;
        if (val > max) max = val;
        return val;
      }
      return NaN;
    });
    return {
      name,
      color: SERIES_COLORS[idx % SERIES_COLORS.length],
      values,
    };
  });

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { series, min: 0, max: 1 };
  }
  if (min === max) {
    min -= 1;
    max += 1;
  }
  return { series, min, max };
}
