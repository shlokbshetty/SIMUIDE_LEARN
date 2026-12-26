import { describe, expect, it } from 'vitest';
import { checkNewFile } from './fileNames';

const file = (name: string) => ({ id: name, name, content: '' });
const sketch = [file('Blink.ino')];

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
