/**
 * Pure Intel HEX parser targeting Arduino Uno ATmega328P (32 KB = 0x4000 16-bit words).
 */

export const UNO_FLASH_BYTES = 0x8000; // 32768 bytes
export const UNO_FLASH_WORDS = 0x4000; // 16384 uint16 words

/**
 * Parse an Intel HEX string into ATmega328P program memory (Uint16Array(0x4000)).
 * @param {string} hex
 * @returns {Uint16Array}
 */
export function parseHex(hex) {
  if (typeof hex !== "string" || !hex.trim()) {
    throw new Error("Intel HEX input is empty.");
  }

  const bytes = new Uint8Array(UNO_FLASH_BYTES);
  bytes.fill(0xff);
  let upperBase = 0;
  let sawDataOrEof = false;

  const lines = hex.split(/\r?\n/);
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx].trim();
    if (!line) continue;
    if (!line.startsWith(":") || line.length < 11) {
      throw new Error(`Invalid Intel HEX record at line ${lineIdx + 1}.`);
    }

    const byteCount = parseInt(line.slice(1, 3), 16);
    const addr = parseInt(line.slice(3, 7), 16);
    const recordType = parseInt(line.slice(7, 9), 16);
    const expectedLen = 11 + byteCount * 2;
    if (
      Number.isNaN(byteCount) ||
      Number.isNaN(addr) ||
      Number.isNaN(recordType) ||
      line.length !== expectedLen
    ) {
      throw new Error(`Malformed Intel HEX record length at line ${lineIdx + 1}.`);
    }

    let sum = byteCount + (addr >> 8) + (addr & 0xff) + recordType;
    const recordData = new Uint8Array(byteCount);
    for (let i = 0; i < byteCount; i++) {
      const b = parseInt(line.slice(9 + i * 2, 11 + i * 2), 16);
      if (Number.isNaN(b)) {
        throw new Error(`Invalid hex byte at line ${lineIdx + 1}.`);
      }
      recordData[i] = b;
      sum += b;
    }
    const checksum = parseInt(line.slice(9 + byteCount * 2, 11 + byteCount * 2), 16);
    if (((sum + checksum) & 0xff) !== 0) {
      throw new Error(`Intel HEX checksum mismatch at line ${lineIdx + 1}.`);
    }

    if (recordType === 0x00) {
      sawDataOrEof = true;
      const base = upperBase + addr;
      if (base + byteCount > UNO_FLASH_BYTES) {
        throw new Error(`Program exceeds Arduino Uno 32 KB flash limit (offset 0x${(base + byteCount).toString(16)}).`);
      }
      bytes.set(recordData, base);
    } else if (recordType === 0x01) {
      sawDataOrEof = true;
      break;
    } else if (recordType === 0x02 && byteCount === 2) {
      upperBase = ((recordData[0] << 8) | recordData[1]) << 4;
    } else if (recordType === 0x04 && byteCount === 2) {
      upperBase = ((recordData[0] << 8) | recordData[1]) << 16;
    }
  }

  if (!sawDataOrEof) {
    throw new Error("Intel HEX contained no data or EOF records.");
  }

  return new Uint16Array(bytes.buffer, bytes.byteOffset, UNO_FLASH_WORDS);
}
