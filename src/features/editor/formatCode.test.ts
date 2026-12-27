import { format as clangFormat } from '@wasm-fmt/clang-format/node';
import { describe, expect, it } from 'vitest';
import { CIRCUIT_TEMPLATES, EXAMPLE_SKETCHES } from '../../project/examples';
import { FORMAT_STYLE, whitespaceEdits } from './formatCode';

const format = (code: string) => clangFormat(code, 'main.cpp', FORMAT_STYLE);

describe('whitespaceEdits', () => {
  const apply = (code: string, after: string) => whitespaceEdits(code, after)
    .reduceRight((text, e) => text.slice(0, e.offset) + e.text + text.slice(e.offset + e.length), code);

  it('gives the formatted text without touching the words', () => {
    const code = 'void setup(){\nx=1;  // é 😀\n\n\n\n}\n\n';
    expect(apply(code, format(code))).toBe(format(code));
    for (const e of whitespaceEdits(code, format(code))) expect(code.slice(e.offset, e.offset + e.length).trim()).toBe('');
    expect(whitespaceEdits('a b', 'a b')).toEqual([]);
  });

  it('replaces everything when more than whitespace changed', () => {
    expect(apply('a b', 'a c d')).toBe('a c d');
    expect(apply('a', 'a;')).toBe('a;');
  });
});

describe('format style', () => {
  it('fixes indentation and spacing', () => {
    expect(format('void setup(){\npinMode(13,OUTPUT);\n      if(x==1){\ndelay( 5 );}\n}\n'))
      .toBe('void setup() {\n  pinMode(13, OUTPUT);\n  if (x == 1) {\n    delay(5);\n  }\n}\n');
  });

  it('leaves tidy sketches as they are', () => {
    for (const code of [...EXAMPLE_SKETCHES.map((e) => e.content), ...CIRCUIT_TEMPLATES.map((t) => t.code)]) expect(format(code)).toBe(code);
  });

  it('keeps includes in order, long lines, short lines and comments', () => {
    const code = [
      '#include <Wire.h>',
      '#include <Adafruit_SSD1306.h>',
      '',
      `const char TEXT[] = "${'long '.repeat(30)}";`,
      'void f() {',
      '  if (a) return;',
      '  switch (mode) {',
      '    case 1: go(); break;',
      '    default: break;',
      '  }',
      '  x = 1;  // note',
      '}',
      '',
    ].join('\n');
    expect(format(code)).toBe(code);
  });

  it('copes with a sketch that does not compile', () => {
    expect(format('void loop() {\nif (true) {\ndelay(1)\n')).toContain('delay(1)');
  });
});
