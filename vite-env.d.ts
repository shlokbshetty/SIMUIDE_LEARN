/// <reference types="vite/client" />

declare module "@wokwi/elements" {
  // Side-effect import that registers custom elements globally
}

declare module "monaco-editor/languages/definitions/cpp/cpp" {
  import type { languages } from "monaco-editor/editor/editor.api";
  export const conf: languages.LanguageConfiguration;
  export const language: languages.IMonarchLanguage;
}
