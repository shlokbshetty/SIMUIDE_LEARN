import { CONSTANTS, DIRECTIVES, FUNCTIONS, KEYWORDS, MEMBERS, OBJECTS, SNIPPETS, type ApiEntry, type CodeSnippet } from './arduinoApi';

export interface Completion {
  label: string;
  kind: 'function' | 'constant' | 'class' | 'snippet' | 'keyword' | 'name';
  detail?: string;
  doc?: string;
  /** In snippet syntax. */
  insert: string;
}

const COMMENTS_AND_STRINGS = /\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g;

function fromApi(entry: ApiEntry, after: string): Completion {
  const { name, args, isVoid } = entry;
  // Renaming the function of an existing call must keep its arguments.
  const call = args === undefined || after.startsWith('(') ? name : `${name}(${args})${isVoid && after.trim() === '' ? ';' : ''}`;
  return { label: name, kind: args === undefined ? 'constant' : 'function', detail: entry.signature, doc: entry.doc, insert: call };
}

const fromSnippet = ({ name, doc, body }: CodeSnippet): Completion => ({ label: name, kind: 'snippet', detail: 'snippet', doc, insert: body });

/** The class of a variable, from a declaration such as `Servo left, right;`. */
function classOf(variable: string, code: string): string | undefined {
  return Object.keys(MEMBERS).find((name) => !OBJECTS.includes(name)
    && new RegExp(`\\b${name}(?:\\s*[&*]\\s*|\\s+)(?:\\w+(?:\\s*=[^,;]*)?\\s*,\\s*)*${variable}\\b`).test(code));
}

/**
 * What to suggest at the cursor.
 * @param before the line up to the cursor
 * @param after  the rest of the line
 * @param sources every file of the sketch, for the names it uses
 */
export function completionsAt(before: string, after: string, sources: string[]): Completion[] {
  if (/^\s*#\s*\w*$/.test(before)) return DIRECTIVES.map(fromSnippet);
  if (/^\s*#\s*include\b/.test(before)) return [];

  const code = sources.join('\n').replace(COMMENTS_AND_STRINGS, ' ');
  if (/\.\s*\w*$/.test(before)) {
    const object = /([A-Za-z_]\w*)\s*\.\s*\w*$/.exec(before)?.[1];
    const type = object && (OBJECTS.includes(object) ? object : classOf(object, code));
    return type ? MEMBERS[type].map((entry) => fromApi(entry, after)) : [];
  }

  const suggestions = [
    ...SNIPPETS.map(fromSnippet),
    ...[...FUNCTIONS, ...CONSTANTS].map((entry) => fromApi(entry, after)),
    ...Object.keys(MEMBERS).filter((name) => name !== 'String').map((name): Completion => ({ label: name, kind: 'class', insert: name })),
    ...KEYWORDS.map((name): Completion => ({ label: name, kind: 'keyword', insert: name })),
  ];

  // Monaco stops suggesting the words of the document once a provider answers, so they are added here.
  const known = new Set(suggestions.map((s) => s.label));
  const typed = /\w*$/.exec(before)![0] + /^\w*/.exec(after)![0];
  const uses = new Map<string, number>();
  for (const [name] of code.matchAll(/\b[A-Za-z_]\w+/g)) uses.set(name, (uses.get(name) ?? 0) + 1);
  for (const [name, count] of uses) {
    if (known.has(name) || (name === typed && count === 1)) continue;
    suggestions.push({ label: name, kind: 'name', insert: name });
  }
  return suggestions;
}
