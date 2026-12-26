import { useState, useEffect, useRef } from "react";
import {
  ChevronDown, ChevronUp,
  Send,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useSimulationStore } from "../../../store/simulationStore";
import { BAUD_RATES } from "../../../sim/serial";

type PanelTab = "problems" | "output" | "serial";

interface BottomPanelProps {
  isVisible: boolean;
  onClose: () => void;
  compileLogs: { type: string; text: string }[];
  isCompiling: boolean;
  activeTab: PanelTab;
  onTabChange: (tab: PanelTab) => void;
  darkMode?: boolean;
  /** Circuit problems from the wiring engine. */
  circuitProblems?: { level: "error" | "warning" | "info"; message: string; key: string }[];
}

const LEVEL_COLOR = { error: "#F44747", warning: "#cca700", info: "#3794ff" } as const;

const isProblem = (log: { type: string }) => log.type === 'error' || log.type === 'warning';

function ProblemsTab({ logs, circuit, dm }: { logs: { type: string; text: string }[]; circuit: NonNullable<BottomPanelProps["circuitProblems"]>; dm: boolean }) {
  const problems = [
    ...circuit.map((c) => ({ level: c.level, text: c.message, key: c.key })),
    ...logs.filter(isProblem).map((l, i) => ({ level: l.type as "error" | "warning", text: l.text, key: `log-${i}` })),
  ];

  if (problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 h-full text-[#858585] py-10">
        <CheckCircle2 size={32} className="mb-2 opacity-50" />
        <span className="text-sm">No problems have been detected in the workspace so far.</span>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin", scrollbarColor: "#424242 transparent" }}>
      {problems.map((p) => (
        <div
          key={p.key}
          className={`flex items-start gap-2 px-3 py-1.5 ${dm ? "hover:bg-[#2a2d2e]" : "hover:bg-[#f3f3f3]"}`}
          style={{ borderBottom: dm ? "1px solid #1a1a1a" : "1px solid #eee" }}
        >
          <span style={{ color: LEVEL_COLOR[p.level], flexShrink: 0, marginTop: "1px" }}>
            <AlertCircle size={14} />
          </span>
          <span style={{ fontSize: "13px", color: dm ? "#cccccc" : "#333" }}>{p.text}</span>
        </div>
      ))}
    </div>
  );
}

function OutputTab({
  logs,
  isCompiling,
  dm,
}: {
  logs: { type: string; text: string }[];
  isCompiling: boolean;
  dm: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const COLOR: Record<string, string> = dm
    ? { info: "#7dd3fc", success: "#4ade80", warning: "#facc15", error: "#f87171", stderr: "#f87171" }
    : { info: "#0369a1", success: "#15803d", warning: "#b45309", error: "#b91c1c", stderr: "#b91c1c" };

  return (
    <div
      className="flex-1 overflow-y-auto p-2.5"
      style={{ fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace", fontSize: "12.5px" }}
    >
      {logs.map((log, i) => (
        <div key={i} style={{ color: COLOR[log.type] || (dm ? "#e2e8f0" : "#191e25"), lineHeight: "20px" }}>
          {log.type === "success" && (
            <span style={{ color: COLOR.success, marginRight: "6px" }}>✓</span>
          )}
          {log.text}
        </div>
      ))}
      {isCompiling && (
        <div style={{ color: COLOR.info }}>
          Compiling...
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}

function TerminalTab() {
  const [history, setHistory] = useState([
    { type: "prompt", text: "$ " },
    { type: "output", text: "Arduino IDE Terminal v2.3.2" },
    { type: "output", text: "Type 'help' for available commands." },
    { type: "prompt", text: "$ " },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const handleCommand = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && input.trim()) {
      const cmd = input.trim();
      const responses: Record<string, string[]> = {
        help: ["Available commands: help, clear, version, list-boards, list-ports"],
        version: ["Arduino IDE v2.3.2 (VS Code Edition)"],
        "list-boards": ["Arduino Uno", "Arduino Nano", "Arduino Mega 2560", "ESP32 Dev Module"],
        "list-ports": ["COM3 (Arduino Uno)", "COM4", "/dev/ttyUSB0"],
        clear: [],
      };

      if (cmd === "clear") {
        setHistory([{ type: "prompt", text: "$ " }]);
      } else {
        const response = responses[cmd] || [`Command not found: ${cmd}`];
        setHistory((h) => [
          ...h,
          { type: "input", text: cmd },
          ...response.map((r) => ({ type: "output", text: r })),
          { type: "prompt", text: "$ " },
        ]);
      }
      setInput("");
    }
  };

  return (
    <div
      className="flex-1 overflow-y-auto p-2 flex flex-col"
      style={{
        fontFamily: "'Consolas','Courier New',monospace",
        fontSize: "13px",
        scrollbarWidth: "thin",
        scrollbarColor: "#424242 transparent",
      }}
    >
      {history.map((h, i) => {
        if (h.type === "prompt" && i === history.length - 1) {
          return (
            <div key={i} className="flex items-center">
              <span style={{ color: "#73C991" }}>$ </span>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleCommand}
                className="flex-1 bg-transparent outline-none"
                style={{ color: "#cccccc", fontSize: "13px", fontFamily: "inherit", caretColor: "#aeafad" }}
                autoFocus
              />
            </div>
          );
        }
        return (
          <div key={i} style={{ color: h.type === "input" ? "#cccccc" : h.type === "prompt" ? "#73C991" : "#858585", lineHeight: "20px" }}>
            {h.type === "prompt" && <span style={{ color: "#73C991" }}>$ </span>}
            {h.text}
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}

const LINE_ENDINGS = [
  { label: "No line ending", value: "" },
  { label: "New line", value: "\n" },
  { label: "Carriage return", value: "\r" },
  { label: "Both NL & CR", value: "\r\n" },
];

function formatTime(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number, width = 2) => String(n).padStart(width, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

/** Drop the line ending and make other control characters visible. */
const printable = (text: string) => text.replace(/\r?\n$/, "").replace(/[^\P{Cc}\t\n]/gu, "\ufffd");

function SerialMonitorTab({ dm }: { dm: boolean }) {
  const { isRunning, serialLog, monitorBaud, sketchBaud, setMonitorBaud, sendSerial, clearSerial } = useSimulationStore();
  const [input, setInput] = useState("");
  const [lineEnding, setLineEnding] = useState("\n");
  const [autoscroll, setAutoscroll] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const baudMismatch = isRunning && sketchBaud !== null && sketchBaud !== monitorBaud;

  useEffect(() => {
    if (autoscroll) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [serialLog, autoscroll]);

  const sendMessage = () => {
    if (!isRunning) return;
    sendSerial(input, lineEnding);
    setInput("");
  };

  const controlBg = dm ? "#1f232a" : "#fcfcfa";
  const borderCol = dm ? "rgba(255,255,255,0.1)" : "#e1e3e2";
  const selectBg = dm ? "#252a32" : "#ffffff";
  const selectBorder = dm ? "1px solid rgba(255,255,255,0.15)" : "1px solid #d0d5d3";
  const textCol = dm ? "#e2e8f0" : "#191e25";
  const mutedCol = dm ? "#94a3b8" : "#64748b";

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Controls */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 flex-shrink-0"
        style={{ borderBottom: `1px solid ${borderCol}`, background: controlBg }}
      >
        <div className="flex items-center gap-1">
          <span style={{ fontSize: "11px", color: mutedCol }}>Baud:</span>
          <select
            value={monitorBaud}
            onChange={(e) => setMonitorBaud(Number(e.target.value))}
            className="outline-none rounded"
            style={{ fontSize: "11px", color: textCol, border: selectBorder, background: selectBg, padding: "2px 6px" }}
          >
            {BAUD_RATES.map((b) => (
              <option key={b} value={b} style={{ background: selectBg }}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={autoscroll}
            onChange={(e) => setAutoscroll(e.target.checked)}
            style={{ accentColor: "#c84b14" }}
          />
          <span style={{ fontSize: "11px", color: mutedCol }}>Autoscroll</span>
        </label>
        <select
          value={lineEnding}
          onChange={(e) => setLineEnding(e.target.value)}
          className="outline-none rounded"
          style={{ fontSize: "11px", color: textCol, border: selectBorder, background: selectBg, padding: "2px 6px" }}
          title="Added to the end of each message you send"
        >
          {LINE_ENDINGS.map((l) => (
            <option key={l.label} value={l.value} style={{ background: selectBg }}>
              {l.label}
            </option>
          ))}
        </select>
        {baudMismatch && (
          <span style={{ fontSize: "11px", color: dm ? "#facc15" : "#b45309", fontWeight: 500 }}>
            The sketch uses {sketchBaud} baud. Select it to read the output.
          </span>
        )}
        <div className="flex-1" />
        <button
          onClick={clearSerial}
          className={`flex items-center gap-1 px-2 py-0.5 rounded ${dm ? "hover:bg-white/10" : "hover:bg-[#eef0ef]"}`}
          style={{ fontSize: "11px", color: mutedCol }}
          title="Clear"
        >
          <Trash2 size={12} /> Clear
        </button>
      </div>
      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-3 py-1.5"
        style={{
          fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
          fontSize: "12.5px",
        }}
      >
        {serialLog.map((entry) => (
          <div key={entry.id} className="flex gap-2" style={{ lineHeight: "20px" }}>
            <span style={{ color: mutedCol, flexShrink: 0, minWidth: "90px" }}>{formatTime(entry.time)}</span>
            <span style={{ color: entry.type === "sent" ? (dm ? "#4ade80" : "#15803d") : textCol, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {entry.type === "sent" ? `> ${entry.text}` : printable(entry.text)}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      {/* Input */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 flex-shrink-0"
        style={{ borderTop: `1px solid ${borderCol}`, background: controlBg }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={!isRunning}
          placeholder={isRunning ? "Send message..." : "Start the simulation to send messages"}
          className="flex-1 outline-none rounded-md"
          style={{
            fontSize: "12.5px",
            color: textCol,
            fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
            border: selectBorder,
            background: selectBg,
            padding: "4px 10px",
          }}
        />
        <button
          onClick={sendMessage}
          disabled={!isRunning}
          className="flex items-center gap-1 px-3 py-1 rounded-md disabled:opacity-45 font-semibold"
          style={{ background: "#c84b14", color: "white", fontSize: "12px" }}
        >
          <Send size={12} /> Send
        </button>
      </div>
    </div>
  );
}

export function BottomPanel({
  isVisible,
  onClose,
  compileLogs,
  isCompiling,
  activeTab,
  onTabChange,
  darkMode = false,
  circuitProblems = [],
}: BottomPanelProps) {

  const dm = darkMode;
  const problemCount = circuitProblems.length + compileLogs.filter(isProblem).length;

  const tabs: { id: PanelTab; label: string }[] = [
    { id: "problems", label: problemCount ? `Problems (${problemCount})` : "Problems" },
    { id: "output", label: "Output" },
    { id: "serial", label: "Serial Monitor" },
  ];

  return (
    <div
      className="flex flex-col"
      style={{ background: dm ? "#181b20" : "#ffffff", borderTop: dm ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e1e3e2" }}
    >
      {/* Panel Header */}
      <div
        className="flex items-center flex-shrink-0"
        style={{ background: dm ? "#1f232a" : "#fcfcfa", borderBottom: dm ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e1e3e2", height: "36px" }}
      >
        <div className="flex items-end h-full">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onTabChange(t.id)}
              aria-expanded={isVisible && activeTab === t.id}
              className="px-2 sm:px-4 h-full text-sm transition-colors relative font-medium"
              style={{
                fontSize: "12px",
                color: isVisible && activeTab === t.id ? (dm ? "#f1f4f9" : "#191e25") : (dm ? "#94a3b8" : "#64748b"),
                borderBottom: isVisible && activeTab === t.id ? "2px solid #c84b14" : "2px solid transparent",
                background: isVisible && activeTab === t.id ? (dm ? "#181b20" : "#ffffff") : "transparent",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="flex items-center px-2 gap-1">
          <button
            onClick={isVisible ? onClose : () => onTabChange(activeTab)}
            className={`flex items-center justify-center rounded ${dm ? 'hover:bg-white/10' : 'hover:bg-[#eef0ef]'}`}
            style={{ width: "22px", height: "22px", color: dm ? "#94a3b8" : "#64748b" }}
            title={isVisible ? "Collapse panel" : "Expand panel"}
          >
            {isVisible ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>
      </div>

      {/* Panel Content */}
      {isVisible && <div className="flex flex-col overflow-hidden" style={{ height: "min(200px, 32dvh)" }}>
        {activeTab === "problems" && <ProblemsTab logs={compileLogs} circuit={circuitProblems} dm={dm} />}
        {activeTab === "output" && <OutputTab logs={compileLogs} isCompiling={isCompiling} dm={dm} />}
        {activeTab === "serial" && <SerialMonitorTab dm={dm} />}
      </div>}
    </div>
  );
}
