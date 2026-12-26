import { Fragment, lazy, Suspense, useEffect, useRef, useState } from "react";
import { X, ChevronDown } from "lucide-react";
import { OpenTab } from "./arduinoData";
import { EXAMPLE_SKETCHES, type ExampleSketch } from "../../../project/examples";

// Monaco is large, so it loads when the editor is first opened.
const CodeEditor = lazy(() => import("./CodeEditor"));

export interface WelcomeActions {
  files: { id: string; name: string }[];
  onNewProject: () => void;
  onOpenProject: () => void;
  onOpenFile: (id: string) => void;
  onLoadExample: (example: ExampleSketch) => void;
}

interface EditorProps {
  tabs: OpenTab[];
  activeTabId: string | null;
  onTabSelect: (id: string) => void;
  onTabClose: (id: string) => void;
  onContentChange: (id: string, content: string) => void;
  /** What the screen shown when no file is open offers. */
  welcome: WelcomeActions;
  darkMode?: boolean;
}

const EXT_ICON_COLORS: Record<string, string> = {
  ino: "#00979D",
  h: "#569CD6",
  cpp: "#CE9178",
  md: "#85C1E9",
  S: "#C586C0",
  asm: "#C586C0",
};

function WelcomeScreen({ actions, darkMode = true }: { actions: WelcomeActions; darkMode?: boolean }) {
  const dm = darkMode;
  const [showExamples, setShowExamples] = useState(false);

  const button = (label: string, detail: string, onClick: () => void) => (
    <button
      key={label}
      onClick={onClick}
      className={`text-left px-4 py-2 rounded transition-colors ${dm ? 'hover:bg-[#2a2d2e]' : 'hover:bg-[#e8ecf0]'}`}
      style={{ border: dm ? "1px solid #333" : "1px solid #d0d0d0", minWidth: "180px" }}
    >
      <div style={{ fontSize: "13px", color: dm ? "#cccccc" : "#333" }}>{label}</div>
      <div style={{ fontSize: "11px", color: dm ? "#858585" : "#888" }}>{detail}</div>
    </button>
  );
  const heading = (text: string) => (
    <div className="mt-4 mb-2" style={{ fontSize: "12px", color: dm ? "#858585" : "#888" }}>{text}</div>
  );

  return (
    <div className="h-full overflow-auto select-none" style={{ background: dm ? "#1e1e1e" : "#ffffff" }}>
      <div className="flex flex-col items-center justify-center min-h-full p-4">
        <div>
          <div className="grid grid-cols-2 gap-3">
            {button("New Project", "Empty circuit and sketch", actions.onNewProject)}
            {button("Open Project...", "Ctrl+O", actions.onOpenProject)}
          </div>
          {heading("Files in this project")}
          <div className="grid grid-cols-2 gap-3">
            {actions.files.map((f) => (
              <Fragment key={f.id}>{button(f.name, "Open", () => actions.onOpenFile(f.id))}</Fragment>
            ))}
            {button("Examples", showExamples ? "Hide" : "Show example sketches", () => setShowExamples((v) => !v))}
          </div>
          {showExamples && (
            <>
              {heading("Example sketches")}
              <div className="grid grid-cols-2 gap-3">
                {EXAMPLE_SKETCHES.map((ex) => button(ex.name, ex.description, () => actions.onLoadExample(ex)))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Editor({ tabs, activeTabId, onTabSelect, onTabClose, onContentChange, welcome, darkMode = true }: EditorProps) {
  const dm = darkMode;
  const activeTab = tabs.find((t) => t.id === activeTabId) || null;
  const [tabListOpen, setTabListOpen] = useState(false);
  const tabListRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tabListOpen) return;
    const close = (e: MouseEvent) => {
      if (!tabListRef.current?.contains(e.target as Node)) setTabListOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [tabListOpen]);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeTabId]);

  if (tabs.length === 0) {
    return <WelcomeScreen actions={welcome} darkMode={darkMode} />;
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: dm ? "#1e1e1e" : "#ffffff" }}>
      {/* Tab bar */}
      <div
        className="flex flex-shrink-0"
        style={{
          background: dm ? "#2d2d2d" : "#ececec",
          borderBottom: dm ? "1px solid #1e1e1e" : "1px solid #d0d0d0",
          height: "35px",
        }}
      >
        <div className="flex flex-1 items-end overflow-x-auto" style={{ scrollbarWidth: "none", minWidth: 0 }}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          const color = EXT_ICON_COLORS[tab.extension] || "#858585";
          return (
            <div
              key={tab.id}
              ref={isActive ? activeTabRef : undefined}
              className="flex items-center gap-1.5 px-3 h-full cursor-pointer select-none group flex-shrink-0"
              style={{
                background: isActive ? (dm ? "#1e1e1e" : "#ffffff") : "transparent",
                borderTop: isActive ? "1px solid #007acc" : "1px solid transparent",
                borderRight: dm ? "1px solid #1e1e1e" : "1px solid #d0d0d0",
                minWidth: "120px",
                maxWidth: "200px",
              }}
              onClick={() => onTabSelect(tab.id)}
            >
              <span style={{ color, flexShrink: 0 }}>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                  <circle cx="5" cy="5" r="4" />
                </svg>
              </span>
              <span
                className="truncate"
                style={{ fontSize: "13px", color: isActive ? (dm ? "#cccccc" : "#333") : (dm ? "#969696" : "#888"), flex: 1 }}
              >
                {tab.isDirty && (
                  <span style={{ color: "#e2c08d", marginRight: "3px" }}>●</span>
                )}
                {tab.name}
              </span>
              <button
                className={`flex items-center justify-center rounded opacity-0 group-hover:opacity-100 transition-all flex-shrink-0 ${dm ? 'hover:bg-[#3c3c3c]' : 'hover:bg-[#d0d0d0]'}`}
                style={{ width: "16px", height: "16px" }}
                onClick={(e) => {
                  e.stopPropagation();
                  onTabClose(tab.id);
                }}
              >
                <X size={11} style={{ color: "#858585" }} />
              </button>
            </div>
          );
        })}
        </div>
        {/* All open tabs, for when they don't fit */}
        <div className="relative flex-shrink-0" ref={tabListRef}>
          <button
            onClick={() => setTabListOpen((v) => !v)}
            className={`flex items-center justify-center px-2 h-full ${dm ? 'hover:bg-[#3c3c3c]' : 'hover:bg-[#d0d0d0]'}`}
            style={{ color: dm ? "#858585" : "#888" }}
            title="Show open files"
          >
            <ChevronDown size={13} />
          </button>
          {tabListOpen && (
            <div
              className="absolute right-0 top-full z-50 py-1 shadow-lg overflow-y-auto"
              style={{ minWidth: "180px", maxHeight: "300px", background: dm ? "#252526" : "#ffffff", border: dm ? "1px solid #454545" : "1px solid #d0d0d0" }}
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { onTabSelect(tab.id); setTabListOpen(false); }}
                  className={`block w-full text-left px-3 py-1 ${dm ? 'hover:bg-[#2a2d2e]' : 'hover:bg-[#e8ecf0]'}`}
                  style={{ fontSize: "13px", color: dm ? "#cccccc" : "#333", fontWeight: tab.id === activeTabId ? 600 : 400 }}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Breadcrumb */}
      {activeTab && (
        <div
          className="flex items-center gap-1 px-3 flex-shrink-0"
          style={{ height: "22px", background: dm ? "#1e1e1e" : "#ffffff", borderBottom: dm ? "1px solid #2a2d2e" : "1px solid #e0e0e0" }}
        >
          <span style={{ fontSize: "12px", color: dm ? "#858585" : "#999" }}>Workspace</span>
          <span style={{ fontSize: "12px", color: dm ? "#555" : "#ccc" }}>›</span>
          <span style={{ fontSize: "12px", color: dm ? "#cccccc" : "#333" }}>{activeTab.name}</span>
        </div>
      )}

      {/* Code area */}
      {activeTab ? (
        <Suspense fallback={<div className="flex-1 p-3" style={{ fontSize: "13px", color: dm ? "#858585" : "#888" }}>Loading editor…</div>}>
          <CodeEditor tab={activeTab} onContentChange={onContentChange} darkMode={darkMode} />
        </Suspense>
      ) : (
        <WelcomeScreen actions={welcome} darkMode={darkMode} />
      )}
    </div>
  );
}