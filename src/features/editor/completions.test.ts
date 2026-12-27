import { describe, expect, it } from 'vitest';
import { completionsAt } from './completions';

const labels = (before: string, ...sources: string[]) => completionsAt(before, '', sources).map((c) => c.label);
const insert = (label: string, before = '', after = '') => completionsAt(before, after, []).find((c) => c.label === label)?.insert;

describe('completionsAt', () => {
  it('offers the Arduino functions as snippets', () => {
    expect(insert('pinMode')).toBe('pinMode(${1:pin}, ${2|OUTPUT,INPUT,INPUT_PULLUP|});');
    expect(insert('digitalRead')).toBe('digitalRead(${1:pin})');
    expect(insert('setup')).toBe('void setup() {\n\t$0\n}');
    expect(labels('')).toEqual(expect.arrayContaining(['loop', 'digitalWrite', 'analogRead', 'analogWrite', 'Serial', 'Servo', 'HIGH', 'A0']));
  });

  it('keeps what already follows the cursor', () => {
    expect(insert('pinMode', 'pin', '(13, OUTPUT);')).toBe('pinMode');
    expect(insert('delay', 'del', ' // wait')).toBe('delay(${1:1000})');
  });

  it('never offers the same name twice', () => {
    const all = labels('', 'int ledPin; void setup() { pinMode(ledPin, OUTPUT); }');
    expect(new Set(all).size).toBe(all.length);
  });

  it('offers members after a dot, by the declared class', () => {
    expect(labels('  Serial.pr')).toContain('println');
    const code = '#include <DHT.h>\n#include <Servo.h>\nServo left, right;\nDHT dht(2, DHT22);\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n';
    expect(labels('  left.', code)).toContain('attach');
    expect(labels('  right.', code)).toContain('attach');
    expect(labels('  dht.', code)).toContain('readHumidity');
    expect(labels('  lcd.', code)).toContain('backlight');
    expect(labels('  other.', code)).toEqual([]);
    expect(labels('  x = 3.', code)).toEqual([]);
  });

  it("offers the sketch's own names, from every file", () => {
    const names = labels('  led', 'const int ledPin = 9;\nvoid loop() {\n  led\n}', 'void spinMotor(); // not commentWord\nchar t[] = "stringWord";');
    expect(names).toEqual(expect.arrayContaining(['ledPin', 'spinMotor']));
    for (const absent of ['led', 'commentWord', 'stringWord']) expect(names).not.toContain(absent);
  });

  it('completes directives after #', () => {
    expect(labels('#inc')).toEqual(['include', 'define']);
    expect(labels('#include <Ser')).toEqual([]);
  });
});
