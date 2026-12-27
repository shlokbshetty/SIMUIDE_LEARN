/**
 * Honest behavioral preview runtime for ESP32 Modules 8 & 9.
 * Does NOT claim native Xtensa CPU execution; interprets the student's sketch
 * structure to drive pins, PWM, Serial, and demo IoT panels while preserving
 * the permanent "Preview: your ESP32 code is not being executed natively" banner.
 */
export class Esp32PreviewRunner {
  constructor({ source = "", lessonId = "", onPinChange = null, onPwmChange = null, onSerial = null, onMqttPublish = null } = {}) {
    this.source = String(source || "");
    this.lessonId = lessonId;
    this.onPinChange = onPinChange;
    this.onPwmChange = onPwmChange;
    this.onSerial = onSerial;
    this.onMqttPublish = onMqttPublish;
    this.running = false;
    this.timer = null;
    this.pinStates = {};
    this.pwmDuties = {};
    this.inputs = { "13": 1, "34": 0 };
    this.analogVolts = { "34": 1.65 };
    this.distanceCm = 25;
    this.dhtTempC = 24.5;
    this.stepCount = 0;
    this.plan = this._analyzeSource(this.source);
  }

  _analyzeSource(src) {
    const clean = src
      .replace(/\/\/.*$/gm, "")
      .replace(/\/\*[\s\S]*?\*\//g, "");

    const outputPins = new Set();
    for (const m of clean.matchAll(/pinMode\s*\(\s*(\d+)\s*,\s*OUTPUT\s*\)/g)) {
      outputPins.add(m[1]);
    }
    const inputPullupPins = new Set();
    for (const m of clean.matchAll(/pinMode\s*\(\s*(\d+)\s*,\s*INPUT_PULLUP\s*\)/g)) {
      inputPullupPins.add(m[1]);
    }

    const ledcPins = new Set();
    for (const m of clean.matchAll(/ledcAttach\s*\(\s*(\d+)/g)) {
      ledcPins.add(m[1]);
    }

    const loopMatch = /void\s+loop\s*\(\s*\)\s*\{([\s\S]*)\}/.exec(clean);
    const loopBody = loopMatch ? loopMatch[1] : clean;

    const writes = [];
    const writeRegex = /(digitalWrite\s*\(\s*(\d+)\s*,\s*(HIGH|LOW|1|0|true|false)\s*\)|delay\s*\(\s*(\d+)\s*\))/g;
    for (const m of loopBody.matchAll(writeRegex)) {
      if (m[2]) {
        writes.push({ type: "write", pin: m[2], level: (m[3] === "HIGH" || m[3] === "1" || m[3] === "true") ? 1 : 0 });
      } else if (m[4]) {
        writes.push({ type: "delay", ms: Math.max(50, Math.min(5000, Number(m[4]) || 200)) });
      }
    }

    const hasHandleClient = /server\.handleClient\s*\(\s*\)/.test(loopBody);
    const hasLedcWrite = /\bledcWrite\s*\(\s*(\d+)\s*,/.exec(loopBody);
    const invertedFade = /255\s*-\s*analogRead/.test(loopBody);
    const hasPulseIn = /pulseIn\s*\(\s*(\d+)/.exec(loopBody);
    const pubMatch = /\.publish\s*\(\s*["']([^"']+)["']/.exec(clean);
    const subMatch = /\.subscribe\s*\(\s*["']([^"']+)["']/.exec(clean);

    return {
      outputPins,
      inputPullupPins,
      ledcPins,
      writes,
      hasHandleClient,
      ledcWritePin: hasLedcWrite ? hasLedcWrite[1] : null,
      invertedFade,
      pulseInPin: hasPulseIn ? hasPulseIn[1] : null,
      mqttPublishTopic: pubMatch ? pubMatch[1] : null,
      mqttSubscribeTopic: subMatch ? subMatch[1] : null
    };
  }

  _emitPin(pin, level) {
    const key = `D${pin}`;
    if (this.pinStates[key] !== level) {
      this.pinStates[key] = level;
      this.onPinChange?.(key, level);
    }
  }

  _emitPwm(pin, duty) {
    const key = `D${pin}`;
    const clamped = Math.max(0, Math.min(1, duty));
    this.pwmDuties[key] = clamped;
    this.pinStates[key] = clamped > 0.05 ? 1 : 0;
    this.onPwmChange?.(key, clamped);
  }

  setInputPin(pin, level) {
    const p = String(pin).replace(/^D/i, "");
    this.inputs[p] = level ? 1 : 0;
    if (this.lessonId === "m9-l2-camera-doorbell" && p === "13" && this.plan.inputPullupPins.has("13")) {
      this._emitPin("2", level === 0 ? 1 : 0);
    }
  }

  setAnalogVolts(pin, volts) {
    const p = String(pin).replace(/^D/i, "");
    this.analogVolts[p] = Math.max(0, Math.min(3.3, Number(volts) || 0));
    this._tickOnce();
  }

  setDistanceCm(cm) {
    this.distanceCm = Math.max(2, Math.min(400, Number(cm) || 25));
  }

  setDhtTempC(tempC) {
    this.dhtTempC = Number(tempC) || 24.5;
  }

  handleWebRoute(route) {
    if (!this.plan.hasHandleClient) {
      this.onSerial?.("[SoftAP] Request timed out: loop() is missing server.handleClient().\n");
      return false;
    }
    if (route === "/on") {
      this._emitPin("2", 1);
      this.onSerial?.("[SoftAP 192.168.4.1] GET /on -> D2 HIGH\n");
      return true;
    }
    if (route === "/off") {
      this._emitPin("2", 0);
      this.onSerial?.("[SoftAP 192.168.4.1] GET /off -> D2 LOW\n");
      return true;
    }
    return false;
  }

  receiveMqttMessage(topic, payload) {
    if (!this.plan.mqttSubscribeTopic || this.plan.mqttSubscribeTopic !== topic) {
      this.onSerial?.(`[MQTT] Ignored "${topic}" (subscribed to "${this.plan.mqttSubscribeTopic || "none"}")\n`);
      return false;
    }
    const on = String(payload).toUpperCase() === "ON" || String(payload) === "1";
    this._emitPin("2", on ? 1 : 0);
    this.onSerial?.(`[MQTT] ${topic} -> ${payload} (D2 ${on ? "HIGH" : "LOW"})\n`);
    return true;
  }

  _tickOnce() {
    this.stepCount += 1;

    if (this.plan.ledcWritePin && this.plan.ledcPins.has(this.plan.ledcWritePin)) {
      const v = this.analogVolts["34"] ?? 1.65;
      const ratio = Math.max(0, Math.min(1, v / 3.3));
      const duty = this.plan.invertedFade ? 1 - ratio : ratio;
      this._emitPwm(this.plan.ledcWritePin, duty);
      return;
    }

    if (this.plan.pulseInPin) {
      this.onSerial?.(`${Math.round(this.distanceCm)}\n`);
      return;
    }

    if (this.plan.mqttPublishTopic) {
      const payload = this.dhtTempC.toFixed(1);
      this.onMqttPublish?.(this.plan.mqttPublishTopic, payload);
      this.onSerial?.(`[MQTT PUB] ${this.plan.mqttPublishTopic}: ${payload}\n`);
      return;
    }

    // Blink / digitalWrite loop playback
    if (this.plan.writes.length > 0) {
      const phase = this.stepCount % 2 === 1 ? 1 : 0;
      for (const w of this.plan.writes) {
        if (w.type === "write" && this.plan.outputPins.has(w.pin)) {
          // Alternate based on parsed write sequence
          const hasHigh = this.plan.writes.some((x) => x.type === "write" && x.pin === w.pin && x.level === 1);
          const hasLow = this.plan.writes.some((x) => x.type === "write" && x.pin === w.pin && x.level === 0);
          if (hasHigh && hasLow) {
            // Alternating pins (e.g. D2 & D4)
            const firstPin = this.plan.writes.find((x) => x.type === "write")?.pin;
            const firstLevel = this.plan.writes.find((x) => x.type === "write" && x.pin === w.pin)?.level ?? 1;
            const val = w.pin === firstPin ? phase : (firstLevel === 0 ? phase : 1 - phase);
            this._emitPin(w.pin, val);
          } else {
            this._emitPin(w.pin, w.level);
          }
        }
      }
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    const firstDelay = this.plan.writes.find((w) => w.type === "delay")?.ms || 500;
    const intervalMs = this.plan.ledcWritePin ? 120 : (this.plan.mqttPublishTopic ? 1500 : Math.max(150, Math.min(1000, firstDelay)));
    this._tickOnce();
    this.timer = setInterval(() => {
      if (!this.running) return;
      this._tickOnce();
    }, intervalMs);
  }

  stop() {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
