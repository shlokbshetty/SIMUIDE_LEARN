/** Reading compiler errors, and fixing the simplest ones without asking the AI. */

export interface CompileError {
  /** The sketch file, without its folder. */
  file: string;
  line: number;
  column: number;
  message: string;
  /** The name the compiler thinks was meant, when it says. */
  suggestion?: string;
}

export interface SourceFile {
  name: string;
  content: string;
}

const LOCATED = /(?:^|[\\/])([^\\/:]+\.(?:ino|cpp|cc|c|h|hpp)):(\d+):(?:(\d+):)?\s*(?:fatal )?error:\s*(.+)$/i;
const SUGGESTION = /(?:suggested alternative|did you mean):?\s*['‘"]([^'’"]+)['’"]/i;
const LINKER = /undefined reference to|multiple definition of/i;

/** Whether a line of compiler output is an error in a sketch, not a missing port or server. */
export const isCompileError = (line: string) => LOCATED.test(line) || LINKER.test(line);

/** Errors in the student's own files, from the compiler's output. */
export function parseCompileErrors(output: string, fileNames: string[]): CompileError[] {
  const errors: CompileError[] = [];
  for (const line of output.split(/\r?\n/)) {
    const m = LOCATED.exec(line);
    if (m) {
      const file = fileNames.find((n) => n.toLowerCase() === m[1].toLowerCase());
      if (!file) continue;
      const message = m[4].trim();
      errors.push({ file, line: Number(m[2]), column: Number(m[3] ?? 1), message, suggestion: SUGGESTION.exec(message)?.[1] });
      continue;
    }
    // GCC puts its suggestion in a note after the error.
    const suggestion = SUGGESTION.exec(line)?.[1];
    const last = errors[errors.length - 1];
    if (suggestion && last) last.suggestion ??= suggestion;
    else if (LINKER.test(line)) {
      errors.push({ file: fileNames[0], line: 1, column: 1, message: line.replace(/^.*?(?=undefined reference|multiple definition)/i, '').trim() });
    }
  }
  return errors;
}

/** Position of the last character of code before an offset, skipping spaces and comments; -1 if none. */
function lastCodeBefore(source: string, offset: number): number {
  let last = -1;
  for (let i = 0; i < offset; i++) {
    const two = source.slice(i, i + 2);
    if (two === '//') {
      const end = source.indexOf('\n', i);
      i = end < 0 ? offset : end;
    } else if (two === '/*') {
      const end = source.indexOf('*/', i + 2);
      i = end < 0 ? offset : end + 1;
    } else if (source[i] === '"' || source[i] === "'") {
      const quote = source[i];
      let j = i + 1;
      while (j < source.length && source[j] !== quote && source[j] !== '\n') j += source[j] === '\\' ? 2 : 1;
      if (j < offset) last = j;
      i = j;
    } else if (!/\s/.test(source[i])) last = i;
  }
  return last;
}

function offsetOf(source: string, line: number, column: number): number {
  let offset = 0;
  for (let n = 1; n < line; n++) {
    const next = source.indexOf('\n', offset);
    if (next < 0) return source.length;
    offset = next + 1;
  }
  return Math.min(source.length, offset + column - 1);
}

const NOT_DECLARED = /^['‘"](\w+)['’"] was not declared in this scope/;

/**
 * Whether a name is a slip for another: wrong capitals, or one letter missing,
 * extra or swapped inside it. Names that differ in a digit, at the end or by a
 * lone capital (led1/led2, ledA/ledB, ledPin/ledRPin) may both be meant.
 */
function isTypo(name: string, meant: string): boolean {
  if (name.toLowerCase() === meant.toLowerCase()) return true;
  const letters = /[a-z]/.test(name) ? /^[a-z]+$/ : /^[A-Z]+$/;
  let i = 0;
  while (i < name.length && name[i] === meant[i]) i++;
  if (i === 0 || i >= Math.min(name.length, meant.length)) return false;
  const [short, long] = name.length < meant.length ? [name, meant] : [meant, name];
  if (long.length === short.length + 1) return letters.test(long[i]) && short.slice(i) === long.slice(i + 1);
  return name.length === meant.length && letters.test(name.slice(i, i + 2))
    && name[i] === meant[i + 1] && name[i + 1] === meant[i] && name.slice(i + 2) === meant.slice(i + 2);
}

/** The file with one error fixed and what was done, or null if this kind of error needs more thought. */
function fixOne(content: string, error: CompileError): { content: string; did: string } | null {
  const at = offsetOf(content, error.line, error.column);
  if (/expected (?:['‘"],['’"] or )?['‘"];['’"] before/.test(error.message)) {
    const last = lastCodeBefore(content, at);
    // After these, a missing semicolon is a symptom of something else.
    if (last < 0 || /[;{}(,#]/.test(content[last])) return null;
    const line = content.slice(0, last + 1).split('\n').length;
    return { content: `${content.slice(0, last + 1)};${content.slice(last + 1)}`, did: `line ${line}: added the missing ;` };
  }
  if (/expected ['‘"]}['’"] at end of input/.test(error.message)) {
    return { content: `${content.replace(/\s*$/, '')}\n}\n`, did: 'end of the file: added the missing }' };
  }
  const name = NOT_DECLARED.exec(error.message)?.[1];
  if (name && error.suggestion && isTypo(name, error.suggestion) && content.startsWith(name, at)) {
    return {
      content: content.slice(0, at) + error.suggestion + content.slice(at + name.length),
      did: `line ${error.line}: changed ${name} to ${error.suggestion}`,
    };
  }
  return null;
}

const MAX_ROUNDS = 4;

/**
 * Fix missing semicolons, unclosed braces and small typos, then rebuild to
 * prove it. Returns the working files, or null if anything else is wrong.
 */
export async function quickFix(
  files: SourceFile[],
  errors: CompileError[],
  build: (files: SourceFile[]) => Promise<{ ok: boolean; errors: CompileError[] }>,
): Promise<{ files: SourceFile[]; fixes: string[] } | null> {
  let current = files;
  let remaining = errors;
  const fixes: string[] = [];
  for (let round = 0; round < MAX_ROUNDS; round++) {
    if (remaining.length === 0) return null;
    // From the end of each file back, so the earlier positions stay right.
    const lastFirst = [...remaining].sort((a, b) => b.line - a.line || b.column - a.column);
    const done: string[] = [];
    for (const error of lastFirst) {
      const file = current.find((f) => f.name === error.file);
      const fixed = file && fixOne(file.content, error);
      if (!fixed) return null;
      done.unshift(`${error.file} ${fixed.did}`);
      current = current.map((f) => (f === file ? { ...f, content: fixed.content } : f));
    }
    fixes.push(...done);
    const result = await build(current);
    if (result.ok) return { files: current, fixes };
    remaining = result.errors;
  }
  return null;
}

const PLAIN: [RegExp, (m: RegExpExecArray, e: CompileError) => string][] = [
  [NOT_DECLARED, (m, e) => (e.suggestion
    ? `"${m[1]}" isn't a name the compiler knows. Did you mean "${e.suggestion}"?`
    : `"${m[1]}" isn't a name the compiler knows. Check its spelling and capitals, and that it is declared before this line.`)],
  [/expected (?:['‘"],['’"] or )?['‘"];['’"] before/, () => 'A semicolon is missing at the end of the statement before this point.'],
  [/expected ['‘"]}['’"] at end of input/, () => 'A { is never closed. Count the braces: every { needs a }.'],
  [/expected ['‘"]\)['’"]/, () => 'A closing bracket ")" is missing here.'],
  [/^([\w./]+\.h): No such file/, (m) => `The library file ${m[1]} isn't installed on this server, or its name is misspelled.`],
  [/too (few|many) arguments to function ['‘"]([^'’"]+)/, (m) => `This call has too ${m[1]} values in its brackets. The function is ${m[2]}.`],
  [/undefined reference to [`'‘"](setup|loop)/, (m) => `The sketch has no ${m[1]}() function. Every sketch needs both setup() and loop().`],
  [/redefinition of ['‘"]([^'’"]+)/, (m) => `${m[1]} is defined twice. Delete or rename one of them.`],
];

/** What an error means, without the compiler's jargon where we know a better way to say it. */
export function explainError(error: CompileError): string {
  for (const [pattern, explain] of PLAIN) {
    const m = pattern.exec(error.message);
    if (m) return `${error.file} line ${error.line}: ${explain(m, error)}`;
  }
  return `${error.file} line ${error.line}: ${error.message}`;
}
