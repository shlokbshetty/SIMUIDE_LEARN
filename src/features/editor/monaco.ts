/**
 * Monaco, bundled with the app so the editor works offline. Only the editor
 * and C++ are included: the full package adds several megabytes of
 * TypeScript, CSS, HTML and JSON tooling.
 */
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import { conf, language } from "monaco-editor/languages/definitions/cpp/cpp";
import "monaco-editor/languages/definitions/cpp/register";
import "monaco-editor/languages/definitions/markdown/register";
import "monaco-editor/features/codeEditor/register";
import "monaco-editor/features/codicon/register";
import "monaco-editor/features/bracketMatching/register";
import "monaco-editor/features/caretOperations/register";
import "monaco-editor/features/clipboard/register";
import "monaco-editor/features/comment/register";
import "monaco-editor/features/contextmenu/register";
import "monaco-editor/features/cursorUndo/register";
import "monaco-editor/features/find/register";
import "monaco-editor/features/folding/register";
import "monaco-editor/features/format/register";
import "monaco-editor/features/gotoLine/register";
import "monaco-editor/features/hover/register";
import "monaco-editor/features/indentation/register";
import "monaco-editor/features/lineSelection/register";
import "monaco-editor/features/linesOperations/register";
import "monaco-editor/features/multicursor/register";
import "monaco-editor/features/smartSelect/register";
// features/suggest/register leaves out the suggestion list itself in 0.58.
import "monaco-editor/editor/contrib/suggest/browser/suggestController";
import "monaco-editor/features/wordHighlighter/register";
import "monaco-editor/features/wordOperations/register";
import { useProjectStore } from "../../project/projectStore";
import { useArduinoStore } from "../../store/arduinoStore";
import { CONSTANTS, FUNCTION_NAMES } from "./arduinoApi";
import { completionsAt, type Completion } from "./completions";
import { loadFormatter, whitespaceEdits } from "./formatCode";

self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

// C++ with Arduino's own names picked out.
monaco.languages.register({ id: "arduino", extensions: [".ino"] });
monaco.languages.setLanguageConfiguration("arduino", conf);
monaco.languages.setMonarchTokensProvider("arduino", {
  ...language,
  tokenizer: {
    ...language.tokenizer,
    root: [
      [new RegExp(`\\b(?:${CONSTANTS.map((c) => c.name).join("|")})\\b`), "arduino-constant"],
      [new RegExp(`\\b(?:${FUNCTION_NAMES.join("|")})\\b`), "arduino-function"],
      [/\b(?:byte|boolean|String|word)\b/, "keyword"],
      ...language.tokenizer.root,
    ],
  },
});

const KINDS: Record<Completion["kind"], monaco.languages.CompletionItemKind> = {
  function: monaco.languages.CompletionItemKind.Function,
  constant: monaco.languages.CompletionItemKind.Constant,
  class: monaco.languages.CompletionItemKind.Class,
  snippet: monaco.languages.CompletionItemKind.Snippet,
  keyword: monaco.languages.CompletionItemKind.Keyword,
  name: monaco.languages.CompletionItemKind.Variable,
};

monaco.languages.registerCompletionItemProvider("arduino", {
  triggerCharacters: [".", "#"],
  provideCompletionItems(model, position) {
    const line = model.getLineContent(position.lineNumber);
    const word = model.getWordUntilPosition(position);
    const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
    const sources = useProjectStore.getState().files.map((f) => f.content);
    return {
      suggestions: completionsAt(line.slice(0, position.column - 1), line.slice(position.column - 1), sources).map((c) => ({
        label: c.label,
        kind: KINDS[c.kind],
        detail: c.detail,
        documentation: c.doc,
        insertText: c.insert,
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        range,
      })),
    };
  },
});

for (const language of ["arduino", "c"]) {
  monaco.languages.registerDocumentFormattingEditProvider(language, {
    async provideDocumentFormattingEdits(model) {
      const format = await loadFormatter();
      const code = model.getValue();
      return whitespaceEdits(code, format(code)).map(({ offset, length, text }) => ({
        range: monaco.Range.fromPositions(model.getPositionAt(offset), model.getPositionAt(offset + length)),
        text,
      }));
    },
  });
}
// The app handles Shift+Alt+F itself, so it can report the result and is the same on every system.
monaco.editor.addKeybindingRule({ keybinding: 0, command: "-editor.action.formatDocument" });

monaco.editor.defineTheme("simuide-light", {
  base: "vs",
  inherit: true,
  rules: [
    { token: "arduino-constant", foreground: "c84b14" },
    { token: "arduino-function", foreground: "14645d" },
  ],
  colors: {
    "editor.background": "#ffffff",
    "editorLineNumber.foreground": "#94a3b8",
    "editor.lineHighlightBackground": "#f8f9f8",
    "editorCursor.foreground": "#c84b14",
  },
});
monaco.editor.defineTheme("simuide-dark", {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "arduino-constant", foreground: "ff8e5c" },
    { token: "arduino-function", foreground: "4fd1c5" },
  ],
  colors: {
    "editor.background": "#181b20",
    "editorLineNumber.foreground": "#64748b",
    "editor.lineHighlightBackground": "#1f232a",
    "editorCursor.foreground": "#f65b17",
  },
});

const MODEL_SCHEME = "sketch";

/** Each file has its own model, which keeps its undo history between tab switches. */
export const modelPath = (fileId: string) => `${MODEL_SCHEME}:/${fileId}`;

// ── Compiler errors, underlined where they are ─────────────────────────────

const MARKER_OWNER = "compiler";

function showDiagnostics(model: monaco.editor.ITextModel) {
  if (model.uri.scheme !== MODEL_SCHEME) return;
  const file = useProjectStore.getState().files.find((f) => modelPath(f.id) === model.uri.toString());
  const markers = useArduinoStore.getState().diagnostics
    // A line edited since the build may have nothing wrong at that position any more.
    .filter((d) => d.file === file?.name && d.line <= model.getLineCount() && model.getLineContent(d.line) === d.source)
    .map((d) => ({
      severity: d.severity === "error" ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
      message: d.message,
      startLineNumber: d.line,
      startColumn: d.startColumn,
      endLineNumber: d.line,
      endColumn: d.endColumn,
    }));
  monaco.editor.setModelMarkers(model, MARKER_OWNER, markers);
}

useArduinoStore.subscribe((s, prev) => {
  if (s.diagnostics !== prev.diagnostics) monaco.editor.getModels().forEach(showDiagnostics);
});
// A file opened after the build.
monaco.editor.onDidCreateModel(showDiagnostics);

// Typing moves the underlines along with the text. Code replaced from outside, such as
// by Pico or an example, reaches the project before the model, and its underlines go.
useProjectStore.subscribe((s, prev) => {
  if (s.files === prev.files) return;
  for (const file of s.files) {
    if (prev.files.includes(file)) continue;
    const model = monaco.editor.getModel(monaco.Uri.parse(modelPath(file.id)));
    if (model && model.getValue() !== file.content) monaco.editor.setModelMarkers(model, MARKER_OWNER, []);
  }
});

// Drop the models of files that no longer exist, e.g. after opening another project.
useProjectStore.subscribe((s, prev) => {
  if (s.files === prev.files) return;
  const paths = new Set(s.files.map((f) => modelPath(f.id)));
  for (const model of monaco.editor.getModels()) {
    if (model.uri.scheme === MODEL_SCHEME && !paths.has(model.uri.toString()) && !model.isAttachedToEditor()) model.dispose();
  }
});
