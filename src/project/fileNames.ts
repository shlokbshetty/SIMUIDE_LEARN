import type { SketchFile } from './types';

// Keep in step with server/services/sketchValidation.js, which rejects the whole build otherwise.
const FILE_NAME = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}\.(ino|h|hpp|c|cpp)$/;
const EXTENSIONS = /\.(ino|h|hpp|c|cpp)$/;
const MAX_FILES = 20;

export const isIno = (name: string) => name.toLowerCase().endsWith('.ino');

/** The name a new sketch file gets, or why it can't be added. No extension means a header. */
export function checkNewFile(typed: string, files: SketchFile[]): { name: string } | { error: string } {
  const trimmed = typed.trim();
  const name = trimmed.includes('.') ? trimmed : `${trimmed}.h`;
  if (!EXTENSIONS.test(name)) return { error: 'Use a .h, .hpp, .c or .cpp file.' };
  if (!FILE_NAME.test(name) || name.includes('..')) {
    return { error: 'Use only letters, numbers, "_", "-" and ".", starting with a letter, number or "_".' };
  }
  if (files.some((f) => f.name.toLowerCase() === name.toLowerCase())) return { error: `${name} already exists.` };
  const ino = files.find((f) => isIno(f.name));
  if (isIno(name) && ino) return { error: `A sketch has one .ino file, and this one has ${ino.name}. Use .h or .cpp.` };
  if (files.length >= MAX_FILES) return { error: `A sketch can have at most ${MAX_FILES} files.` };
  return { name };
}

/** The new name for a file, or why it can't have it. No extension keeps the current one. */
export function checkRename(typed: string, file: SketchFile, files: SketchFile[]): { name: string } | { error: string } {
  const trimmed = typed.trim();
  const name = trimmed.includes('.') ? trimmed : `${trimmed}${file.name.slice(file.name.lastIndexOf('.'))}`;
  if (name === file.name) return { name };
  const others = files.filter((f) => f.id !== file.id);
  if (isIno(file.name) && !isIno(name) && !others.some((f) => isIno(f.name))) {
    return { error: `${file.name} is the sketch itself, so its name has to end in .ino.` };
  }
  return checkNewFile(name, others);
}

/** What a new file starts with. */
export function newFileContent(name: string): string {
  return /\.(h|hpp)$/.test(name) ? '#pragma once\n\n' : `// ${name}\n`;
}
