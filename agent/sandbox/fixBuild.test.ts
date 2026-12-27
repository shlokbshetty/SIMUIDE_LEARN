import { describe, expect, it } from 'vitest';
import { parseCompileErrors, type SourceFile } from '../toolkit/build';
import type { BuildResult } from '../toolkit';
import { fixBuild, type FixHost } from './fixBuild';
import { testHost } from './testHost';

const fail = (output: string): BuildResult => ({ ok: false, hex: null, errors: parseCompileErrors(output, ['sketch.ino']) });
const OK: BuildResult = { ok: true, hex: 'HEX', errors: [] };
const MISSING_SEMICOLON = 'void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}\n';

function setup(code: string, build: (code: string) => BuildResult, replies: Record<string, unknown>[] = [], online = true) {
  const pico = testHost({ code, build, replies });
  const files = () => [{ name: 'sketch.ino', content: pico.project.files.code }];
  const write = (f: SourceFile[]) => { pico.project.files = { code: f[0].content }; };
  const host: FixHost = { files, build: async (f) => build(f[0].content), write, revert: () => write([{ name: 'sketch.ino', content: code }]), agent: () => pico.host, online };
  return { host, pico, code: () => pico.project.files.code };
}

const undeclared = (c: string) => (c.includes('ledPni') ? fail("sketch.ino:2:11: error: 'ledPni' was not declared in this scope") : OK);

describe('fixBuild', () => {
  it('fixes a missing semicolon by itself', async () => {
    const t = setup(MISSING_SEMICOLON, (c) => (/OUTPUT\);/.test(c) ? OK : fail("sketch.ino:3:1: error: expected ';' before '}' token")), [], false);
    const result = await fixBuild(t.host);
    expect(result).toMatchObject({ status: 'fixed', hex: 'HEX' });
    expect(t.code()).toBe(MISSING_SEMICOLON.replace('OUTPUT)', 'OUTPUT);'));
    expect(t.pico.requests).toHaveLength(0);
  });

  it('asks Pico about anything harder, and checks the answer', async () => {
    const t = setup('ledPni', undeclared, [
      { text: 'Renamed it.', action: 'write_code', code: 'ledPni again' }, { text: 'Declared ledPin.', action: 'write_code', code: 'ledPin' }]);
    expect(await fixBuild(t.host)).toMatchObject({ status: 'fixed', hex: 'HEX' });
    expect(t.code()).toBe('ledPin');
    expect(t.pico.requests[0].compilerDiagnostics[0]).toMatch(/ledPni/);
    expect(t.pico.requests[1].repair.attempt).toBe(1);
  });

  it('puts the code back when it can not fix it', async () => {
    const t = setup('ledPni', undeclared, [1, 2, 3].map((n) => ({ text: 'Try', action: 'write_code', code: `ledPni ${n}` })));
    const result = await fixBuild(t.host);
    expect(result.status).toBe('not-fixed');
    expect(result.text).toMatch(/your code is as you wrote it[\s\S]*"ledPni" isn't a name the compiler knows/);
    expect(t.code()).toBe('ledPni');
  });

  it('explains the errors when the AI is offline', async () => {
    const t = setup('ledPni', undeclared, [], false);
    expect((await fixBuild(t.host)).text).toMatch(/without the AI:\n• sketch.ino line 2: "ledPni"/);
  });

  it('knows when there is nothing to fix or no compiler', async () => {
    expect((await fixBuild(setup('fine', () => OK).host)).status).toBe('nothing-to-fix');
    const none = setup('x', () => ({ ok: false, hex: null, errors: [], unavailable: 'arduino-cli not found' }));
    expect(await fixBuild(none.host)).toMatchObject({ status: 'unavailable', text: "I couldn't build the sketch: arduino-cli not found" });
  });
});
