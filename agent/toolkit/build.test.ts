import { describe, expect, it } from 'vitest';
import { parseCompileErrors, quickFix, type CompileError } from './build';

// Real output from arduino-cli 1.x with avr-gcc 7.3 on Windows.
const DIR = 'C:\\Users\\me\\AppData\\Local\\Temp\\simuide-sketch-rB4pgC\\sketch\\sketch.ino';
const GCC = `${DIR}: In function 'void setup()':
${DIR}:3:3: error: 'pinmode' was not declared in this scope
   pinmode(led, OUTPUT);
   ^~~~~~~
${DIR}:3:3: note: suggested alternative: 'pinMode'
   pinmode(led, OUTPUT);
   ^~~~~~~
   pinMode
${DIR}:5:3: error: expected ';' before 'digitalWrite'
   digitalWrite(led, HIGH);
   ^~~~~~~~~~~~
Error during build: exit status 1`;
const SKETCH = `int led = 13; // the led
void setup() {
  pinmode(led, OUTPUT);
  Serial.begin(9600) // start; now
  digitalWrite(led, HIGH);
}
void loop() {}
`;

const never = async () => { throw new Error('should not rebuild'); };

describe('compiler errors', () => {
  it('reads file, line, message and the suggestion in the following note', () => {
    expect(parseCompileErrors(GCC, ['sketch.ino'])).toEqual([
      { file: 'sketch.ino', line: 3, column: 3, message: "'pinmode' was not declared in this scope", suggestion: 'pinMode' },
      { file: 'sketch.ino', line: 5, column: 3, message: "expected ';' before 'digitalWrite'", suggestion: undefined },
    ]);
  });

  it('keeps missing headers and linker errors, and skips library files and tool failures', () => {
    expect(parseCompileErrors('/tmp/s/sketch/sketch.ino:1:10: fatal error: Nope.h: No such file or directory', ['sketch.ino'])[0].message)
      .toBe('Nope.h: No such file or directory');
    expect(parseCompileErrors("C:\\T\\sketch/sketch.ino:2: undefined reference to `helper()'", ['sketch.ino'])[0].message)
      .toBe("undefined reference to `helper()'");
    expect(parseCompileErrors('/lib/DHT/DHT.cpp:4:1: error: boom', ['sketch.ino'])).toEqual([]);
    expect(parseCompileErrors('Failed to start arduino-cli (arduino-cli.exe): spawn ENOENT', ['sketch.ino'])).toEqual([]);
  });

  it('fixes simple mistakes and only trusts a clean rebuild', async () => {
    const built: string[] = [];
    const fixed = await quickFix([{ name: 'sketch.ino', content: SKETCH }], parseCompileErrors(GCC, ['sketch.ino']), async ([f]) => {
      built.push(f.content);
      return { ok: true, errors: [] };
    });
    // The semicolon goes before the comment, not inside it.
    expect(fixed?.files[0].content).toBe(SKETCH.replace('pinmode', 'pinMode').replace('begin(9600) //', 'begin(9600); //'));
    expect(built).toHaveLength(1);
    expect(fixed?.fixes).toEqual(['sketch.ino line 3: changed pinmode to pinMode', 'sketch.ino line 4: added the missing ;']);
  });

  it.each([
    ['LED_PN', 'LED_PIN', true], ['digitalWrte', 'digitalWrite', true], ['ledPiin', 'ledPin', true], ['ledPni', 'ledPin', true], ['bttuonPin', 'buttonPin', false],
    ['led1', 'led2', false], ['ledA', 'ledB', false], ['ledR', 'led', false], ['ledRPin', 'ledPin', false], ['LED_1_PIN', 'LED__PIN', false], ['analogRead', 'digitalRead', false],
  ])('reads %s as a slip for %s: %s', async (name, suggestion, expected) => {
    const error = { file: 'sketch.ino', line: 1, column: 1, message: `'${name}' was not declared in this scope`, suggestion };
    const fixed = await quickFix([{ name: 'sketch.ino', content: `${name} = 1;` }], [error], async () => ({ ok: true, errors: [] }));
    expect(fixed?.files[0].content ?? null).toBe(expected ? `${suggestion} = 1;` : null);
  });

  it('leaves anything else to the AI, even when some errors are simple', async () => {
    const files = [{ name: 'sketch.ino', content: SKETCH }];
    const unknown: CompileError = { file: 'sketch.ino', line: 6, column: 1, message: "'frobnicate' was not declared in this scope" };
    expect(await quickFix(files, [...parseCompileErrors(GCC, ['sketch.ino']), unknown], never)).toBeNull();
    // A suggestion for a different word is a guess.
    expect(await quickFix(files, [{ ...unknown, line: 3, column: 3, message: "'pinmode' was not declared in this scope", suggestion: 'pulseIn' }], never)).toBeNull();
  });

  it('gives up when rebuilding does not help', async () => {
    const files = [{ name: 'sketch.ino', content: 'void setup() {\nvoid loop() {}\n' }];
    const error = { file: 'sketch.ino', line: 2, column: 14, message: "expected '}' at end of input" };
    let builds = 0;
    expect(await quickFix(files, [error], async () => { builds++; return { ok: false, errors: [error] }; })).toBeNull();
    expect(builds).toBeLessThanOrEqual(4);
  });
});
