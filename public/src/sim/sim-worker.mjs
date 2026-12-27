import { AvrRunner, CPU_FREQ_HZ } from "./avr-runner.mjs";
import {
  BuzzerModel,
  ServoModel,
  HcSr04Model,
  Dht22Model,
  Lcd1602I2cModel,
  Ssd1306Model,
  KeypadModel
} from "./part-models.mjs";

const runner = new AvrRunner();
let running = false;
let serialQueue = [];
let tickTimer = null;
let lastWallMs = 0;
let lastSimCycles = 0;

let activePeripherals = {
  buzzer: null,
  servo: null,
  hcsr04: null,
  dht22: null,
  lcd: null,
  oled: null,
  keypad: null
};

function configurePeripherals(cfg = {}) {
  activePeripherals.buzzer = cfg.buzzerPin ? new BuzzerModel({ pin: cfg.buzzerPin }) : null;
  activePeripherals.servo = cfg.servoPin ? new ServoModel({ pin: cfg.servoPin }) : null;
  activePeripherals.hcsr04 = cfg.hcsr04 ? new HcSr04Model(cfg.hcsr04) : null;
  activePeripherals.dht22 = cfg.dht22 ? new Dht22Model(cfg.dht22) : null;
  activePeripherals.lcd = cfg.lcdAddr ? new Lcd1602I2cModel({ address: cfg.lcdAddr }) : null;
  activePeripherals.oled = cfg.oledAddr ? new Ssd1306Model({ address: cfg.oledAddr }) : null;
  activePeripherals.keypad = cfg.keypad ? new KeypadModel(cfg.keypad) : null;

  const addrs = new Set();
  if (cfg.lcdAddr) addrs.add(cfg.lcdAddr);
  if (cfg.oledAddr) addrs.add(cfg.oledAddr);
  runner.registeredI2cAddrs = addrs.size > 0 ? addrs : null;
}

runner.onPinChange = (pin, pinState, isHigh, cycle) => {
  activePeripherals.buzzer?.observePinChange(pin, isHigh, cycle);
  activePeripherals.servo?.observePinChange(pin, isHigh, cycle);
  activePeripherals.hcsr04?.observePinChange(pin, isHigh, cycle, (p, evs) => runner.schedulePinSequence(p, evs));
  activePeripherals.dht22?.observePinChange(pin, pinState, isHigh, cycle, (p, evs) => runner.schedulePinSequence(p, evs));
};

runner.onPortSync = (r) => {
  activePeripherals.keypad?.syncRunner(r);
};

runner.onI2CWrite = (addr, bytes) => {
  activePeripherals.lcd?.processI2CTransaction(addr, bytes);
  activePeripherals.oled?.processI2CTransaction(addr, bytes);
};

runner.onSerialByte = (b) => {
  serialQueue.push(b);
};

function emitTelemetry(speedPct = 100) {
  const snap = runner.snapshot();
  let serialText = "";
  if (serialQueue.length > 0) {
    serialText = String.fromCharCode(...serialQueue);
    serialQueue = [];
  }
  const peripherals = {};
  if (activePeripherals.buzzer) peripherals.buzzer = activePeripherals.buzzer.status(snap.cycles);
  if (activePeripherals.servo) peripherals.servo = { angle: activePeripherals.servo.angle, pulseUs: activePeripherals.servo.lastPulseUs };
  if (activePeripherals.lcd) {
    peripherals.lcd = {
      characters: Array.from(activePeripherals.lcd.characters),
      backlight: activePeripherals.lcd.backlight
    };
  }
  if (activePeripherals.oled) {
    peripherals.oled = {
      rgba: activePeripherals.oled.toRgba(),
      litPixels: activePeripherals.oled.litPixelCount()
    };
  }
  self.postMessage({
    type: "tick",
    cycles: snap.cycles,
    simMs: snap.simMs,
    pinStates: snap.pinStates,
    pwmDuties: snap.pwmDuties,
    peripherals,
    speedPct: Math.max(0, Math.min(100, Math.round(speedPct))),
    serialText
  });
}

function scheduleNextSlice() {
  if (!running) return;
  const wallNow = performance.now();
  const dtSec = Math.min(0.05, Math.max(0.004, (wallNow - lastWallMs) / 1000));
  lastWallMs = wallNow;

  const targetCycles = Math.round(CPU_FREQ_HZ * dtSec);
  const sliceStart = performance.now();
  const maxWallBudgetMs = 38;

  const endCycle = runner.cpu.cycles + targetCycles;
  while (runner.cpu.cycles < endCycle) {
    runner.stepCycles(Math.min(4096, endCycle - runner.cpu.cycles));
    if (performance.now() - sliceStart > maxWallBudgetMs) break;
  }

  const cyclesDone = runner.cpu.cycles - lastSimCycles;
  lastSimCycles = runner.cpu.cycles;
  const speedPct = dtSec > 0 ? ((cyclesDone / CPU_FREQ_HZ) / dtSec) * 100 : 100;

  emitTelemetry(speedPct);
  if (running) {
    tickTimer = setTimeout(scheduleNextSlice, 4);
  }
}

self.onmessage = (event) => {
  const msg = event.data || {};
  try {
    if (msg.type === "configurePeripherals") {
      configurePeripherals(msg.config || {});
    } else if (msg.type === "setDistanceCm") {
      activePeripherals.hcsr04?.setDistanceCm(msg.distanceCm);
    } else if (msg.type === "setDht22Values") {
      if (activePeripherals.dht22) {
        if (msg.temperatureC !== undefined) activePeripherals.dht22.temperatureC = Number(msg.temperatureC);
        if (msg.humidityPct !== undefined) activePeripherals.dht22.humidityPct = Number(msg.humidityPct);
      }
    } else if (msg.type === "setKeypadKey") {
      if (activePeripherals.keypad) {
        activePeripherals.keypad.setKey(msg.key || null);
        activePeripherals.keypad.syncRunner(runner);
      }
    } else if (msg.type === "load") {
      running = false;
      clearTimeout(tickTimer);
      serialQueue = [];
      runner.loadHex(msg.hex);
      lastSimCycles = runner.cpu.cycles;
      emitTelemetry(100);
      self.postMessage({ type: "loaded" });
    } else if (msg.type === "start") {
      if (running) return;
      running = true;
      lastWallMs = performance.now();
      lastSimCycles = runner.cpu.cycles;
      scheduleNextSlice();
    } else if (msg.type === "stop") {
      running = false;
      clearTimeout(tickTimer);
      emitTelemetry(0);
    } else if (msg.type === "reset") {
      running = false;
      clearTimeout(tickTimer);
      serialQueue = [];
      runner.reset();
      lastSimCycles = runner.cpu.cycles;
      emitTelemetry(100);
    } else if (msg.type === "setInputPin") {
      runner.setPinInput(msg.pin, msg.level);
    } else if (msg.type === "schedulePinSequence") {
      runner.schedulePinSequence(msg.pin, msg.events || []);
    } else if (msg.type === "setAnalog") {
      runner.setAnalogVoltage(msg.pinOrChannel, msg.volts);
    } else if (msg.type === "serialInput") {
      const text = String(msg.text || "");
      for (let i = 0; i < text.length; i++) {
        runner.writeSerialByte(text.charCodeAt(i));
      }
    }
  } catch (err) {
    running = false;
    clearTimeout(tickTimer);
    self.postMessage({ type: "error", message: err?.message || String(err) });
  }
};
