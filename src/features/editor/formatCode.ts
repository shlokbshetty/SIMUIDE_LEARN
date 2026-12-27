/** Close to the Arduino IDE's own style: two spaces, braces on the same line, and line breaks left alone. */
export const FORMAT_STYLE = JSON.stringify({
  BasedOnStyle: 'LLVM',
  ColumnLimit: 0,
  IndentWidth: 2,
  IndentCaseLabels: true,
  AllowShortBlocksOnASingleLine: 'Always',
  AllowShortCaseLabelsOnASingleLine: true,
  AllowShortIfStatementsOnASingleLine: 'AllIfsAndElse',
  AllowShortLoopsOnASingleLine: true,
  KeepEmptyLinesAtTheStartOfBlocks: false,
  MaxEmptyLinesToKeep: 2,
  SortIncludes: 'Never',
  SpacesBeforeTrailingComments: 2,
});

export interface TextEdit { offset: number; length: number; text: string }

/**
 * The edits that turn `before` into `after`, which differ only in whitespace.
 * Leaving the words alone keeps the cursor and the error underlines on them.
 */
export function whitespaceEdits(before: string, after: string): TextEdit[] {
  const edits: TextEdit[] = [];
  const spaceAt = (text: string, at: number) => {
    let end = at;
    while (end < text.length && /\s/.test(text[end])) end++;
    return text.slice(at, end);
  };
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    const old = spaceAt(before, i);
    const text = spaceAt(after, j);
    if (old !== text) edits.push({ offset: i, length: old.length, text });
    i += old.length;
    j += text.length;
    // More than whitespace changed after all, so replace everything.
    if (before[i] !== after[j]) return [{ offset: 0, length: before.length, text: after }];
    i++;
    j++;
  }
  return edits;
}

/** clang-format is 2.7 MB, so it loads the first time it is needed. */
export async function loadFormatter(): Promise<(code: string) => string> {
  const clang = await import('@wasm-fmt/clang-format/vite');
  await clang.default();
  return (code) => clang.format(code, 'main.cpp', FORMAT_STYLE);
}
