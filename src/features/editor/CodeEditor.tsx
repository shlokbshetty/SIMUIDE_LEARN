import { useEffect, useRef, useState } from "react";
import MonacoEditor, { type OnMount } from "@monaco-editor/react";
import type { OpenTab } from "./types";
import { modelPath } from "./monaco";
import { loadFormatter } from "./formatCode";
import { FORMAT_CODE_EVENT, type FormatCodeRequest } from "./formatEvent";

const LANGUAGES: Record<string, { id: string; label: string }> = {
  ino: { id: "arduino", label: "C++/Arduino" },
  h: { id: "arduino", label: "C++/Arduino" },
  hpp: { id: "arduino", label: "C++/Arduino" },
  cpp: { id: "arduino", label: "C++/Arduino" },
  c: { id: "c", label: "C" },
  md: { id: "markdown", label: "Markdown" },
};
const PLAIN_TEXT = { id: "plaintext", label: "Plain Text" };

const OPTIONS = {
  fontFamily: "'JetBrains Mono', 'Consolas', 'Courier New', monospace",
  fontSize: 13,
  lineHeight: 20,
  tabSize: 2,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 8 },
  fixedOverflowWidgets: true,
};

interface CodeEditorProps {
  tab: OpenTab;
  onContentChange: (id: string, content: string) => void;
  darkMode: boolean;
}

export default function CodeEditor({ tab, onContentChange, darkMode }: CodeEditorProps) {
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const language = LANGUAGES[tab.extension] ?? PLAIN_TEXT;
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

  useEffect(() => {
    const onFormat = (e: Event) => {
      const action = editorRef.current?.getAction("editor.action.formatDocument");
      if (!action?.isSupported()) return;
      e.preventDefault();
      const { report } = (e as CustomEvent<FormatCodeRequest>).detail;
      editorRef.current?.focus();
      loadFormatter().then(() => action.run()).then(
        () => report(`Formatted ${tab.name}`),
        () => report("Could not load the formatter. Check your connection and try again"),
      );
    };
    window.addEventListener(FORMAT_CODE_EVENT, onFormat);
    return () => window.removeEventListener(FORMAT_CODE_EVENT, onFormat);
  }, [tab.name]);

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
    // The model outlives this component, so the file may have changed since it was last shown.
    if (editor.getValue() !== tab.content) editor.setValue(tab.content);
    const showCursor = () => {
      const p = editor.getPosition();
      if (p) setCursor({ line: p.lineNumber, column: p.column });
    };
    showCursor();
    editor.onDidChangeCursorPosition(showCursor);
    editor.onDidChangeModel(showCursor);
    editor.focus();
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden" style={{ background: darkMode ? "#181b20" : "#ffffff" }}>
      <div className="flex-1" style={{ minHeight: 0 }}>
        <MonacoEditor
          path={modelPath(tab.id)}
          language={language.id}
          value={tab.content}
          theme={darkMode ? "simuide-dark" : "simuide-light"}
          options={OPTIONS}
          keepCurrentModel
          onMount={handleMount}
          onChange={(value) => onContentChange(tab.id, value ?? "")}
        />
      </div>
      <div
        className="flex items-center px-3 gap-2 flex-shrink-0 font-mono"
        style={{
          height: "24px",
          background: darkMode ? "#1f232a" : "#fcfcfa",
          borderTop: darkMode ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e1e3e2",
          fontSize: "11px",
          color: darkMode ? "#94a3b8" : "#64748b",
        }}
      >
        <span>Ln {cursor.line}, Col {cursor.column}</span>
        <span style={{ opacity: 0.4 }}>|</span>
        <span>UTF-8</span>
        <span style={{ opacity: 0.4 }}>|</span>
        <span style={{ color: darkMode ? "#ff8e5c" : "#c84b14", fontWeight: 600 }}>{language.label}</span>
      </div>
    </div>
  );
}
