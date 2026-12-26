import { describe, expect, it } from 'vitest';
import { checkNewFile, checkRename } from './fileNames';

const file = (name: string) => ({ id: name, name, content: '' });
const sketch = [file('Blink.ino')];

describe('checkRename', () => {
  const files = [file('Blink.ino'), file('motor.h')];
  const [ino, header] = files;

  it('keeps the extension when none is typed, and allows a change of case', () => {
    expect(checkRename('Fade', ino, files)).toEqual({ name: 'Fade.ino' });
    expect(checkRename('Motor.h', header, files)).toEqual({ name: 'Motor.h' });
    expect(checkRename('motor.cpp', header, files)).toEqual({ name: 'motor.cpp' });
  });

  it('keeps exactly one .ino, and no duplicates', () => {
    for (const [name, f] of [['Blink.cpp', ino], ['other.ino', header], ['a b', header]] as const) expect(checkRename(name, f, files)).toHaveProperty('error');
    expect(checkRename('util', header, [...files, file('util.h')])).toHaveProperty('error');
  });
});

describe('checkNewFile', () => {
  it('makes a header when no extension is given', () => {
    expect(checkNewFile(' motor ', sketch)).toEqual({ name: 'motor.h' });
  });

  it('accepts the source files the server compiles', () => {
    for (const name of ['a.h', 'a.hpp', 'a.c', 'a.cpp', '_my-lib.v2.h']) expect(checkNewFile(name, sketch)).toEqual({ name });
  });

  it('allows an .ino only when the sketch has none', () => {
    expect(checkNewFile('second.ino', sketch)).toHaveProperty('error', expect.stringContaining('Blink.ino'));
    expect(checkNewFile('main.ino', [file('a.h')])).toEqual({ name: 'main.ino' });
  });

  it('refuses names the server would reject, and duplicates', () => {
    for (const name of ['', 'notes.md', 'my file', '../a.h', 'a..h', '-a.h', 'a.H', '.h', 'x'.repeat(70)]) {
      expect(checkNewFile(name, sketch), name).toHaveProperty('error');
    }
    expect(checkNewFile('Util', [...sketch, file('util.h')])).toHaveProperty('error');
  });

  it('stops at the server limit of 20 files', () => {
    const many = [...sketch, ...Array.from({ length: 19 }, (_, i) => file(`f${i}.h`))];
    expect(checkNewFile('one-more', many)).toHaveProperty('error');
    expect(checkNewFile('one-more', many.slice(1))).toEqual({ name: 'one-more.h' });
  });
});
