export interface ProbeReading {
  voltage: number;
  floating: boolean;
}

export interface ProbeTarget {
  partId: string;
  pin: string;
  label: string;
}

export interface MultimeterResult {
  deltaV: number | null;
  redText: string;
  blackText: string;
  deltaText: string;
  continuity: boolean;
  status: string;
}

const fmtV = (reading: ProbeReading | null) => {
  if (!reading) return '—';
  if (reading.floating) return 'FLOAT';
  return `${reading.voltage.toFixed(2)} V`;
};

/** Evaluate two multimeter probe readings into display strings and continuity status. */
export function evaluateMultimeter(
  red: ProbeReading | null,
  black: ProbeReading | null
): MultimeterResult {
  const redText = fmtV(red);
  const blackText = fmtV(black);

  if (!red && !black) {
    return {
      deltaV: null,
      redText,
      blackText,
      deltaText: '—',
      continuity: false,
      status: 'Click a pin to place the Red probe.',
    };
  }
  if (!black) {
    return {
      deltaV: null,
      redText,
      blackText,
      deltaText: red && !red.floating ? `${red.voltage.toFixed(2)} V` : redText,
      continuity: false,
      status: red?.floating
        ? 'Red probe is floating (no path to power or ground).'
        : 'Click a second pin to place the Black (COM) probe.',
    };
  }
  if (!red) {
    return {
      deltaV: null,
      redText,
      blackText,
      deltaText: '—',
      continuity: false,
      status: 'Click a pin to place the Red probe.',
    };
  }
  if (red.floating || black.floating) {
    return {
      deltaV: null,
      redText,
      blackText,
      deltaText: 'FLOAT',
      continuity: false,
      status: red.floating && black.floating
        ? 'Both probed pins are floating.'
        : red.floating
          ? 'Red probe pin is floating.'
          : 'Black (COM) probe pin is floating.',
    };
  }

  const deltaV = red.voltage - black.voltage;
  const continuity = Math.abs(deltaV) < 0.05;
  return {
    deltaV,
    redText,
    blackText,
    deltaText: `${deltaV.toFixed(2)} V`,
    continuity,
    status: continuity ? 'Continuity / equipotential (~0 V difference)' : 'Potential difference measured',
  };
}
