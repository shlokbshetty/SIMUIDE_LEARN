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
import "monaco-editor/features/gotoLine/register";
import "monaco-editor/features/indentation/register";
import "monaco-editor/features/lineSelection/register";
import "monaco-editor/features/linesOperations/register";
import "monaco-editor/features/multicursor/register";
import "monaco-editor/features/smartSelect/register";
import "monaco-editor/features/suggest/register";
import "monaco-editor/features/wordHighlighter/register";
import "monaco-editor/features/wordOperations/register";
import { useProjectStore } from "../../../project/projectStore";

self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

const CONSTANTS = "HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN|A[0-7]|MSBFIRST|LSBFIRST|CHANGE|RISING|FALLING";
const FUNCTIONS =
  "setup|loop|pinMode|digitalWrite|digitalRead|analogRead|analogWrite|analogReference|delay|delayMicroseconds|" +
  "millis|micros|map|constrain|min|max|abs|sq|sqrt|pow|random|randomSeed|tone|noTone|pulseIn|shiftIn|shiftOut|" +
  "attachInterrupt|detachInterrupt|interrupts|noInterrupts|Serial|Wire|SPI|Servo|print|println|begin|available|" +
  "read|write|attach|detach|parseInt|parseFloat|readString|readStringUntil";

// C++ with Arduino's own names picked out.
monaco.languages.register({ id: "arduino", extensions: [".ino"] });
monaco.languages.setLanguageConfiguration("arduino", conf);
monaco.languages.setMonarchTokensProvider("arduino", {
  ...language,
  tokenizer: {
    ...language.tokenizer,
    root: [
      [new RegExp(`\\b(?:${CONSTANTS})\\b`), "arduino-constant"],
      [new RegExp(`\\b(?:${FUNCTIONS})\\b`), "arduino-function"],
      [/\b(?:byte|boolean|String|word)\b/, "keyword"],
      ...language.tokenizer.root,
    ],
  },
});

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

// Drop the models of files that no longer exist, e.g. after opening another project.
useProjectStore.subscribe((s, prev) => {
  if (s.files === prev.files) return;
  const paths = new Set(s.files.map((f) => modelPath(f.id)));
  for (const model of monaco.editor.getModels()) {
    if (model.uri.scheme === MODEL_SCHEME && !paths.has(model.uri.toString()) && !model.isAttachedToEditor()) model.dispose();
  }
});
