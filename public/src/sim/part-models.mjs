/**
 * Part behaviour models for SimuIDE Learn (Phases 3 & 4: all 14 Section 4 part models).
 * Every model works identically in headless Node unit tests and browser Web Workers.
 */

import { PinState } from "../../curriculum/preview/vendor/avr8js.bundle.mjs";

export const CPU_FREQ_HZ = 16_000_000;

export class PushbuttonModel {
  constructor({ bounce = false, bounceMs = 5, pullup = true } = {}) {
    this.bounce = bounce;
    this.bounceMs = bounceMs;
    this.pullup = pullup;
    this.pressed = false;
  }

  transition(nextPressed) {
    this.pressed = Boolean(nextPressed);
    const settled = this.pressed ? false : (this.pullup ? null : false);
    if (!this.bounce) {
      return [{ afterUs: 0, level: settled }];
    }
    const targetLow = this.pressed ? false : true;
    const bouncePeriodUs = Math.max(400, Math.round((this.bounceMs * 1000) / 5));
    return [
      { afterUs: 0, level: targetLow },
      { afterUs: bouncePeriodUs, level: !targetLow },
      { afterUs: bouncePeriodUs * 2, level: targetLow },
      { afterUs: bouncePeriodUs * 3, level: !targetLow },
      { afterUs: bouncePeriodUs * 4, level: targetLow },
      { afterUs: this.bounceMs * 1000, level: settled }
    ];
  }
}

export class PotentiometerModel {
  constructor({ vcc = 5.0, fraction = 0.5 } = {}) {
    this.vcc = vcc;
    this.fraction = Math.max(0, Math.min(1, fraction));
  }
  setFraction(f) {
    this.fraction = Math.max(0, Math.min(1, Number(f) || 0));
    return this.getVoltage();
  }
  setPercent(pct) {
    return this.setFraction((Number(pct) || 0) / 100);
  }
  getVoltage() {
    return Number((this.vcc * this.fraction).toFixed(3));
  }
  getExpectedAdc(bits = 10) {
    return Math.round((this.getVoltage() / this.vcc) * ((1 << bits) - 1));
  }
}

/**
 * LDR module model: per Section 4 & M3-L3, brighter light lowers analog voltage.
 */
export class LdrSensorModel {
  constructor({ vcc = 5.0, brightnessPct = 20, thresholdVolts = 2.7 } = {}) {
    this.vcc = vcc;
    this.brightnessPct = Math.max(0, Math.min(100, brightnessPct));
    this.thresholdVolts = thresholdVolts;
  }
  setBrightnessPct(pct) {
    this.brightnessPct = Math.max(0, Math.min(100, Number(pct) || 0));
    return this.getVoltage();
  }
  getVoltage() {
    const frac = this.brightnessPct / 100;
    const minV = 0.2;
    const maxV = Math.min(this.vcc, 4.8);
    return Number((maxV - frac * (maxV - minV)).toFixed(3));
  }
  getExpectedAdc(bits = 10) {
    return Math.round((this.getVoltage() / this.vcc) * ((1 << bits) - 1));
  }
  getDigitalOut() {
    return this.getVoltage() >= this.thresholdVolts;
  }
}

export class RgbLedModel {
  constructor({ common = "cathode" } = {}) {
    this.common = common;
  }
  compute({ rDuty = 0, gDuty = 0, bDuty = 0, rCurrentMa = 13.6, gCurrentMa = 12.7, bCurrentMa = 9.1 } = {}) {
    const scale = (duty, iMa) => (duty > 0.02 && iMa > 0.2 ? Number(Math.min(1, Math.max(0.05, (iMa * duty) / 14)).toFixed(3)) : 0);
    return {
      ledRed: scale(rDuty, rCurrentMa),
      ledGreen: scale(gDuty, gCurrentMa),
      ledBlue: scale(bDuty, bCurrentMa),
      currentMa: Number((rDuty * rCurrentMa + gDuty * gCurrentMa + bDuty * bCurrentMa).toFixed(2))
    };
  }
}

export class BuzzerModel {
  constructor({ pin = "8" } = {}) {
    this.pin = pin;
    this.lastRiseCycle = null;
    this.lastEdgeCycle = 0;
    this.freqHz = 0;
    this.notesHeard = [];
    this.lastNoteBucket = 0;
  }
  observePinChange(pin, isHigh, cycle) {
    if (pin !== this.pin) return;
    this.lastEdgeCycle = cycle;
    if (!isHigh) return;
    if (this.lastRiseCycle !== null) {
      const periodCycles = cycle - this.lastRiseCycle;
      if (periodCycles >= 800 && periodCycles <= 400_000) {
        const hz = Math.round(CPU_FREQ_HZ / periodCycles);
        this.freqHz = hz;
        if (Math.abs(hz - this.lastNoteBucket) > 15) {
          this.notesHeard.push(hz);
          this.lastNoteBucket = hz;
        }
      } else if (periodCycles > 400_000) {
        this.freqHz = 0;
        this.lastNoteBucket = 0;
      }
    }
    this.lastRiseCycle = cycle;
  }
  isPlaying(currentCycle) {
    if (this.freqHz <= 0) return false;
    return currentCycle - this.lastEdgeCycle <= Math.round(CPU_FREQ_HZ * 0.04);
  }
  status(currentCycle) {
    const active = this.isPlaying(currentCycle);
    return {
      hasSignal: active,
      freqHz: active ? this.freqHz : 0,
      notesHeard: [...this.notesHeard]
    };
  }
}

export class ServoModel {
  constructor({ pin = "9", minUs = 544, maxUs = 2400 } = {}) {
    this.pin = pin;
    this.minUs = minUs;
    this.maxUs = maxUs;
    this.riseCycle = null;
    this.lastPulseUs = 1472;
    this.angle = 90;
  }
  observePinChange(pin, isHigh, cycle) {
    if (pin !== this.pin) return;
    if (isHigh) {
      this.riseCycle = cycle;
      return;
    }
    if (this.riseCycle !== null) {
      const widthUs = (cycle - this.riseCycle) / 16;
      this.riseCycle = null;
      if (widthUs >= 400 && widthUs <= 2600) {
        this.lastPulseUs = Math.round(widthUs);
        const norm = (widthUs - this.minUs) / (this.maxUs - this.minUs);
        this.angle = Math.max(0, Math.min(180, Math.round(norm * 180)));
      }
    }
  }
}

export class HcSr04Model {
  constructor({ trigPin = "9", echoPin = "10", distanceCm = 20 } = {}) {
    this.trigPin = trigPin;
    this.echoPin = echoPin;
    this.distanceCm = Math.max(2, Math.min(400, Number(distanceCm) || 20));
    this.trigRiseCycle = null;
  }
  setDistanceCm(cm) {
    this.distanceCm = Math.max(2, Math.min(400, Number(cm) || 20));
  }
  observePinChange(pin, isHigh, cycle, scheduleFn) {
    if (pin !== this.trigPin) return;
    if (isHigh) {
      this.trigRiseCycle = cycle;
      return;
    }
    if (this.trigRiseCycle !== null) {
      const widthUs = (cycle - this.trigRiseCycle) / 16;
      this.trigRiseCycle = null;
      if (widthUs >= 9) {
        const echoUs = Math.round(this.distanceCm * 58);
        scheduleFn(this.echoPin, [
          { afterUs: 120, level: true },
          { afterUs: 120 + echoUs, level: false }
        ]);
      }
    }
  }
}

export class Dht22Model {
  constructor({ dataPin = "2", temperatureC = 25.0, humidityPct = 60.0 } = {}) {
    this.dataPin = dataPin;
    this.temperatureC = Number(temperatureC) || 25.0;
    this.humidityPct = Math.max(0, Math.min(100, Number(humidityPct) || 60.0));
    this.hostLowStartCycle = null;
    this.busyUntilCycle = 0;
  }

  encodeFrameBytes() {
    const rh10 = Math.max(0, Math.min(1000, Math.round(this.humidityPct * 10)));
    const b0 = (rh10 >> 8) & 0xff;
    const b1 = rh10 & 0xff;
    const neg = this.temperatureC < 0 ? 0x80 : 0x00;
    const tAbs10 = Math.max(0, Math.min(32767, Math.round(Math.abs(this.temperatureC) * 10)));
    const b2 = neg | ((tAbs10 >> 8) & 0x7f);
    const b3 = tAbs10 & 0xff;
    const checksum = (b0 + b1 + b2 + b3) & 0xff;
    return [b0, b1, b2, b3, checksum];
  }

  buildPulseSequence() {
    const bytes = this.encodeFrameBytes();
    const events = [];
    // Wait ~30 us while MCU finishes INPUT_PULLUP pullTime, then drive 80 us LOW + 80 us HIGH ack
    let t = 30;
    events.push({ afterUs: t, level: false });
    t += 80;
    events.push({ afterUs: t, level: true });
    t += 80;
    for (const byte of bytes) {
      for (let bit = 7; bit >= 0; bit--) {
        const one = (byte >> bit) & 1;
        events.push({ afterUs: t, level: false });
        t += 50;
        events.push({ afterUs: t, level: true });
        t += one ? 70 : 26;
      }
    }
    events.push({ afterUs: t, level: false });
    t += 50;
    events.push({ afterUs: t, level: null });
    return { events, totalUs: t };
  }

  observePinChange(pin, pinState, _isHigh, cycle, scheduleFn) {
    if (pin !== this.dataPin) return;
    if (cycle < this.busyUntilCycle) return;
    if (pinState === PinState.Low) {
      if (this.hostLowStartCycle === null) this.hostLowStartCycle = cycle;
      return;
    }
    if (this.hostLowStartCycle !== null && (pinState === PinState.Input || pinState === PinState.InputPullUp)) {
      const heldUs = (cycle - this.hostLowStartCycle) / 16;
      this.hostLowStartCycle = null;
      if (heldUs >= 500 && heldUs < 15_000) {
        const { events, totalUs } = this.buildPulseSequence();
        this.busyUntilCycle = cycle + Math.round((totalUs / 1e6) * CPU_FREQ_HZ);
        scheduleFn(this.dataPin, events);
      }
    }
  }
}

export class Lcd1602I2cModel {
  constructor({ address = 0x27 } = {}) {
    this.address = address;
    this.characters = new Uint8Array(32).fill(32);
    this.backlight = false;
    this.displayOn = false;
    this.cursorX = 0;
    this.cursorY = 0;
    this.ddramAddr = 0;
    this.highNibble = null;
    this.lastByte = 0;
    this.init8Count = 0;
  }

  processI2CTransaction(addr, bytes) {
    if (addr !== this.address) return false;
    for (const byte of bytes) {
      this.backlight = Boolean(byte & 0x08);
      const enNow = Boolean(byte & 0x04);
      const enPrev = Boolean(this.lastByte & 0x04);
      if (enPrev && !enNow) {
        const rs = Boolean(this.lastByte & 0x01);
        const nibble = (this.lastByte >> 4) & 0x0f;
        this.#handleNibble(rs, nibble);
      }
      this.lastByte = byte;
    }
    return true;
  }

  #handleNibble(rs, nibble) {
    if (this.init8Count < 3 && !rs && nibble === 0x03) {
      this.init8Count += 1;
      this.highNibble = null;
      return;
    }
    if (this.init8Count === 3 && !rs && nibble === 0x02) {
      this.init8Count = 99;
      this.highNibble = null;
      return;
    }
    if (this.highNibble === null) {
      this.highNibble = nibble;
      return;
    }
    const fullByte = (this.highNibble << 4) | nibble;
    this.highNibble = null;
    if (rs) {
      const row = this.ddramAddr >= 0x40 ? 1 : 0;
      const col = (this.ddramAddr - (row ? 0x40 : 0x00)) & 0x0f;
      if (col >= 0 && col < 16) {
        this.characters[row * 16 + col] = fullByte & 0xff;
      }
      this.ddramAddr = (row ? 0x40 : 0x00) + ((col + 1) & 0x1f);
      this.cursorX = Math.min(15, col + 1);
      this.cursorY = row;
    } else {
      if (fullByte === 0x01) {
        this.characters.fill(32);
        this.ddramAddr = 0;
        this.cursorX = 0;
        this.cursorY = 0;
      } else if (fullByte === 0x02) {
        this.ddramAddr = 0;
        this.cursorX = 0;
        this.cursorY = 0;
      } else if ((fullByte & 0xf8) === 0x08) {
        this.displayOn = Boolean(fullByte & 0x04);
      } else if (fullByte & 0x80) {
        this.ddramAddr = fullByte & 0x7f;
        this.cursorY = this.ddramAddr >= 0x40 ? 1 : 0;
        this.cursorX = (this.ddramAddr - (this.cursorY ? 0x40 : 0)) & 0x0f;
      }
    }
  }

  getLine(row) {
    const start = row === 1 ? 16 : 0;
    return String.fromCharCode(...this.characters.slice(start, start + 16)).replace(/\s+$/g, "");
  }
}

export class Ssd1306Model {
  constructor({ address = 0x3c } = {}) {
    this.address = address;
    this.width = 128;
    this.height = 64;
    this.gddram = new Uint8Array(1024);
    this.displayOn = false;
    this.colStart = 0;
    this.colEnd = 127;
    this.pageStart = 0;
    this.pageEnd = 7;
    this.col = 0;
    this.page = 0;
    this.cmdExpectArgs = 0;
    this.pendingCmd = 0;
    this.cmdArgs = [];
  }

  processI2CTransaction(addr, bytes) {
    if (addr !== this.address || !bytes.length) return false;
    let idx = 0;
    const ctrl = bytes[idx++];
    // Continuous command or data stream (Adafruit_SSD1306 sends Co=0 D/C#=0 for cmds and Co=0 D/C#=1 for GDDRAM)
    if ((ctrl & 0x40) === 0) {
      while (idx < bytes.length) this.#handleCommandByte(bytes[idx++]);
    } else {
      while (idx < bytes.length) {
        const b = bytes[idx++];
        if (this.page < 8 && this.col < 128) {
          this.gddram[this.page * 128 + this.col] = b;
        }
        this.col += 1;
        if (this.col > this.colEnd) {
          this.col = this.colStart;
          this.page += 1;
          if (this.page > this.pageEnd) this.page = this.pageStart;
        }
      }
    }
    return true;
  }

  #handleCommandByte(b) {
    if (this.cmdExpectArgs > 0) {
      this.cmdArgs.push(b);
      this.cmdExpectArgs -= 1;
      if (this.cmdExpectArgs === 0) {
        if (this.pendingCmd === 0x21) {
          this.colStart = Math.min(127, this.cmdArgs[0]);
          this.colEnd = Math.min(127, this.cmdArgs[1]);
          this.col = this.colStart;
        } else if (this.pendingCmd === 0x22) {
          this.pageStart = Math.min(7, this.cmdArgs[0]);
          this.pageEnd = Math.min(7, this.cmdArgs[1]);
          this.page = this.pageStart;
        }
      }
      return;
    }
    if (b === 0x20 || b === 0x81 || b === 0x8d || b === 0xa8 || b === 0xd3 || b === 0xd5 || b === 0xd9 || b === 0xda || b === 0xdb) {
      this.pendingCmd = b;
      this.cmdArgs = [];
      this.cmdExpectArgs = 1;
    } else if (b === 0x21 || b === 0x22) {
      this.pendingCmd = b;
      this.cmdArgs = [];
      this.cmdExpectArgs = 2;
    } else if (b === 0xae) {
      this.displayOn = false;
    } else if (b === 0xaf) {
      this.displayOn = true;
    } else if (b >= 0xb0 && b <= 0xb7) {
      this.page = b & 0x07;
    } else if (b >= 0x00 && b <= 0x0f) {
      this.col = (this.col & 0xf0) | (b & 0x0f);
    } else if (b >= 0x10 && b <= 0x1f) {
      this.col = (this.col & 0x0f) | ((b & 0x0f) << 4);
    }
  }

  litPixelCount() {
    let count = 0;
    for (let i = 0; i < this.gddram.length; i++) {
      let v = this.gddram[i];
      while (v) { count += v & 1; v >>= 1; }
    }
    return count;
  }

  toRgba() {
    const out = new Uint8ClampedArray(this.width * this.height * 4);
    for (let page = 0; page < 8; page++) {
      for (let x = 0; x < 128; x++) {
        const byte = this.gddram[page * 128 + x];
        for (let bit = 0; bit < 8; bit++) {
          const y = page * 8 + bit;
          const idx = (y * 128 + x) * 4;
          const on = (byte >> bit) & 1;
          out[idx] = on ? 147 : 8;
          out[idx + 1] = on ? 229 : 13;
          out[idx + 2] = on ? 255 : 22;
          out[idx + 3] = 255;
        }
      }
    }
    return out;
  }
}

export class PirModel {
  constructor({ outPin = "2", holdMs = 3000 } = {}) {
    this.outPin = outPin;
    this.holdMs = holdMs;
  }
  triggerSequence() {
    return [
      { afterUs: 0, level: true },
      { afterUs: this.holdMs * 1000, level: false }
    ];
  }
}

export class KeypadModel {
  constructor({ rowPins = ["9", "8", "7", "6"], colPins = ["5", "4", "3"] } = {}) {
    this.rowPins = rowPins;
    this.colPins = colPins;
    this.keys = [
      ["1", "2", "3"],
      ["4", "5", "6"],
      ["7", "8", "9"],
      ["*", "0", "#"]
    ];
    this.heldKey = null;
  }

  setKey(key) {
    this.heldKey = key || null;
  }

  findKeyCoords(key) {
    for (let r = 0; r < this.keys.length; r++) {
      const c = this.keys[r].indexOf(key);
      if (c >= 0) return { row: r, col: c };
    }
    return null;
  }

  syncRunner(runner) {
    if (!this.heldKey) {
      for (const colPin of this.colPins) runner.setPinInput(colPin, null);
      for (const rowPin of this.rowPins) runner.setPinInput(rowPin, null);
      return;
    }
    const coords = this.findKeyCoords(this.heldKey);
    if (!coords) return;
    const rowPin = this.rowPins[coords.row];
    const colPin = this.colPins[coords.col];
    const rowLow = runner.getPinState(rowPin) === PinState.Low;
    const colLow = runner.getPinState(colPin) === PinState.Low;

    for (const cp of this.colPins) {
      if (cp === colPin && rowLow) runner.setPinInput(cp, false);
      else if (runner.getPinState(cp) !== PinState.Low && runner.getPinState(cp) !== PinState.High) runner.setPinInput(cp, null);
    }
    for (const rp of this.rowPins) {
      if (rp === rowPin && colLow) runner.setPinInput(rp, false);
      else if (runner.getPinState(rp) !== PinState.Low && runner.getPinState(rp) !== PinState.High) runner.setPinInput(rp, null);
    }
  }
}

export class GasSensorModel {
  constructor({ vcc = 5.0, ppm = 200, thresholdPpm = 400 } = {}) {
    this.vcc = vcc;
    this.ppm = Math.max(0, Math.min(1000, Number(ppm) || 0));
    this.thresholdPpm = thresholdPpm;
  }
  setPpm(ppm) {
    this.ppm = Math.max(0, Math.min(1000, Number(ppm) || 0));
    return this.getVoltage();
  }
  getVoltage() {
    // Scaled cleanly so ppm=400 aligns around ADC ~400 (~1.95V) and gas=600 reads ~600 (~2.93V)
    return Number(Math.min(this.vcc, (this.ppm / 1023) * this.vcc).toFixed(3));
  }
  getDigitalOut() {
    return this.ppm >= this.thresholdPpm;
  }
}

export class RelayModel {
  constructor({ inPin = "7", activeHigh = true } = {}) {
    this.inPin = inPin;
    this.activeHigh = activeHigh;
    this.energized = false;
  }
  updateFromPinState(isHigh) {
    const next = this.activeHigh ? Boolean(isHigh) : !Boolean(isHigh);
    const changed = next !== this.energized;
    this.energized = next;
    return changed;
  }
  getClosedContacts() {
    return this.energized ? ["COM", "NO"] : ["COM", "NC"];
  }
}
