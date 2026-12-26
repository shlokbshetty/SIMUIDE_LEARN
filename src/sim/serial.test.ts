import { describe, expect, it } from 'vitest';
import { FRAME_CYCLES, SimEngine } from './engine';
import { BAUD_RATES, nearestBaud, receiveAtBaud } from './serial';
import { part } from './testCircuits';
import echoHex from './__fixtures__/serial_echo.hex?raw';
import analogHex from './__fixtures__/analog_serial.hex?raw';

const bytes = (text: string) => new TextEncoder().encode(text);

function start(hex: string) {
  const engine = new SimEngine([part('arduino-uno')], [], hex);
  const out = { text: '' };
  engine.onSerial = (ch) => { out.text += ch; };
  const run = (seconds: number) => { for (let i = 0; i < seconds * 60; i++) engine.step(FRAME_CYCLES); };
  run(0.1);
  return { engine, out, run };
}

describe('receiveAtBaud', () => {
  it('is exact at equal speeds and tolerates the Uno clock error', () => {
    for (let b = 0; b < 256; b++) {
      expect(receiveAtBaud(b, 9600, 9600)).toBe(b);
      expect(receiveAtBaud(b, 117647, 115200)).toBe(b);
      expect(receiveAtBaud(b, 115200, 117647)).toBe(b);
    }
  });

  it('garbles text at the wrong speed', () => {
    expect(receiveAtBaud(65, 9600, 19200)).not.toBe(65);
    expect(receiveAtBaud(65, 115200, 9600)).not.toBe(65);
  });

  it('names the standard speed', () => {
    expect(nearestBaud(117647)).toBe(115200);
    for (const b of BAUD_RATES) expect(nearestBaud(b)).toBe(b);
  });
});

describe('Serial input', () => {
  it('delivers a message longer than the receive buffer, in order', () => {
    const { engine, out, run } = start(echoHex);
    engine.setMonitorBaud(9600);
    const message = Array.from({ length: 60 }, (_, i) => `line ${i}`).join('\n');
    engine.sendSerial(bytes(message));
    run(1);
    expect(out.text).toBe(message);
  });

  it('accepts another message while the first is still arriving', () => {
    const { engine, out, run } = start(echoHex);
    engine.sendSerial(bytes('first '));
    engine.sendSerial(bytes('second'));
    run(0.1);
    expect(out.text).toBe('first second');
  });

  it('loses bytes sent before Serial.begin() and still works afterwards', () => {
    const engine = new SimEngine([part('arduino-uno')], [], echoHex);
    let text = '';
    engine.onSerial = (ch) => { text += ch; };
    engine.sendSerial(bytes('early'));
    for (let i = 0; i < 6; i++) engine.step(FRAME_CYCLES);
    engine.sendSerial(bytes('later'));
    for (let i = 0; i < 6; i++) engine.step(FRAME_CYCLES);
    expect(text).toBe('later');
  });

  it('is garbled at the wrong monitor speed, and recovers when it is corrected', () => {
    const { engine, out, run } = start(analogHex);
    expect(nearestBaud(engine.serialBaud!)).toBe(115200);
    engine.setMonitorBaud(9600);
    out.text = '';
    run(0.2);
    expect(out.text).not.toMatch(/\d/);
    engine.setMonitorBaud(115200);
    out.text = '';
    run(0.2);
    expect(out.text).toMatch(/^[\d\r\n]+$/);
  });
});
