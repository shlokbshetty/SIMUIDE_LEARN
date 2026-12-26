/** Speeds offered by the Serial Monitor. */
export const BAUD_RATES = [
  300, 1200, 2400, 4800, 9600, 19200, 38400, 57600, 74880, 115200, 230400, 250000, 500000, 1000000, 2000000,
];

/**
 * The byte a receiver reads when it listens at a different speed than the
 * sender. It samples the middle of where it expects each bit to be, so small
 * differences do no harm and large ones produce garbage, as on real hardware.
 */
export function receiveAtBaud(byte: number, sentBaud: number, receiverBaud: number): number {
  const frame = (byte << 1) | 0x200; // start bit (0), 8 data bits, stop bit (1)
  let received = 0;
  for (let bit = 0; bit < 8; bit++) {
    const sentBit = Math.floor((bit + 1.5) * (sentBaud / receiverBaud));
    const level = sentBit > 9 ? 1 : (frame >> sentBit) & 1; // the line idles high
    received |= level << bit;
  }
  return received;
}

/** The standard speed closest to what the chip's clock divider really produces. */
export function nearestBaud(actual: number): number {
  return BAUD_RATES.reduce((best, b) => (Math.abs(b - actual) < Math.abs(best - actual) ? b : best));
}
