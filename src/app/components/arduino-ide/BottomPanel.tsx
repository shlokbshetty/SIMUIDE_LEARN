import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Maximize2,
  Minimize2,
  ChevronDown,
  Send,
  Trash2,
  BarChart2,
  Terminal,
  AlertCircle,
  Info,
  CheckCircle2,
} from "lucide-react";
import { serialMessages, compilerOutput } from "./arduinoData";
import { useSimulationStore } from "../../../store/simulationStore";
import { BAUD_RATES } from "../../../sim/serial";

type PanelTab = "problems" | "output" | "terminal" | "serial";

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
}: {
  logs: { type: string; text: string }[];
  isCompiling: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const COLOR: Record<string, string> = {
    info: "#9CDCFE",
    success: "#4EC9B0",
    warning: "#cca700",
    error: "#F44747",
    stderr: "#F44747",
  };

  return (
    <div
      className="flex-1 overflow-y-auto p-2"
      style={{ fontFamily: "'Consolas','Courier New',monospace", fontSize: "13px", scrollbarWidth: "thin", scrollbarColor: "#424242 transparent" }}
    >
      {logs.map((log, i) => (
        <div key={i} style={{ color: COLOR[log.type] || "#cccccc", lineHeight: "20px" }}>
          {log.type === "success" && (
            <span style={{ color: "#4EC9B0", marginRight: "6px" }}>✓</span>
          )}
          {log.text}
        </div>
      ))}
      {isCompiling && (
        <div style={{ color: "#9CDCFE" }} className="animate-pulse">
          ▶ Compiling...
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

function SerialMonitorTab() {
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

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Controls */}
      <div
        className="flex items-center gap-2 px-2 py-1 flex-shrink-0"
        style={{ borderBottom: "1px solid #1e1e1e", background: "#252526" }}
      >
        <div className="flex items-center gap-1">
          <span style={{ fontSize: "11px", color: "#858585" }}>Baud:</span>
          <select
            value={monitorBaud}
            onChange={(e) => setMonitorBaud(Number(e.target.value))}
            className="bg-transparent outline-none"
            style={{ fontSize: "11px", color: "#cccccc", border: "1px solid #555", background: "#3c3c3c", padding: "1px 4px" }}
          >
            {BAUD_RATES.map((b) => (
              <option key={b} value={b} style={{ background: "#252526" }}>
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
            style={{ accentColor: "#007acc" }}
          />
          <span style={{ fontSize: "11px", color: "#858585" }}>Autoscroll</span>
        </label>
        <select
          value={lineEnding}
          onChange={(e) => setLineEnding(e.target.value)}
          className="outline-none"
          style={{ fontSize: "11px", color: "#cccccc", border: "1px solid #555", background: "#3c3c3c", padding: "1px 4px" }}
          title="Added to the end of each message you send"
        >
          {LINE_ENDINGS.map((l) => (
            <option key={l.label} value={l.value} style={{ background: "#252526" }}>
              {l.label}
            </option>
          ))}
        </select>
        {baudMismatch && (
          <span style={{ fontSize: "11px", color: "#cca700" }}>
            The sketch uses {sketchBaud} baud. Select it to read the output.
          </span>
        )}
        <div className="flex-1" />
        <button
          onClick={clearSerial}
          className="flex items-center gap-1 px-2 py-0.5 hover:bg-[#3c3c3c] rounded"
          style={{ fontSize: "11px", color: "#858585" }}
          title="Clear"
        >
          <Trash2 size={12} /> Clear
        </button>
      </div>
      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-2 py-1"
        style={{
          fontFamily: "'Consolas','Courier New',monospace",
          fontSize: "13px",
          scrollbarWidth: "thin",
          scrollbarColor: "#424242 transparent",
        }}
      >
        {serialLog.map((entry) => (
          <div key={entry.id} className="flex gap-2" style={{ lineHeight: "20px" }}>
            <span style={{ color: "#555", flexShrink: 0, minWidth: "90px" }}>{formatTime(entry.time)}</span>
            <span style={{ color: entry.type === "sent" ? "#73C991" : "#cccccc", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {entry.type === "sent" ? `> ${entry.text}` : printable(entry.text)}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      {/* Input */}
      <div
        className="flex items-center gap-2 px-2 py-1 flex-shrink-0"
        style={{ borderTop: "1px solid #1e1e1e", background: "#252526" }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={!isRunning}
          placeholder={isRunning ? "Send message..." : "Start the simulation to send messages"}
          className="flex-1 bg-transparent outline-none"
          style={{
            fontSize: "13px",
            color: "#cccccc",
            fontFamily: "'Consolas','Courier New',monospace",
            border: "1px solid #555",
            background: "#3c3c3c",
            padding: "2px 8px",
          }}
        />
        <button
          onClick={sendMessage}
          disabled={!isRunning}
          className="flex items-center gap-1 px-3 py-1 rounded disabled:opacity-50"
          style={{ background: "#007acc", color: "white", fontSize: "12px" }}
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
  darkMode = true,
  circuitProblems = [],
}: BottomPanelProps) {
  if (!isVisible) return null;
  const dm = darkMode;
  const problemCount = circuitProblems.length + compileLogs.filter(isProblem).length;

  const tabs: { id: PanelTab; label: string }[] = [
    { id: "problems", label: problemCount ? `Problems (${problemCount})` : "Problems" },
    { id: "output", label: "Output" },
    { id: "terminal", label: "Terminal" },
    { id: "serial", label: "Serial Monitor" },
  ];

  return (
    <div
      className="flex flex-col"
      style={{ background: dm ? "#1e1e1e" : "#ffffff", borderTop: dm ? "1px solid #333" : "1px solid #d0d0d0" }}
    >
      {/* Panel Header */}
      <div
        className="flex items-center flex-shrink-0"
        style={{ background: dm ? "#252526" : "#f0f0f0", borderBottom: dm ? "1px solid #1e1e1e" : "1px solid #d0d0d0", height: "35px" }}
      >
        <div className="flex items-end h-full">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className="px-4 h-full text-sm transition-colors relative"
              style={{
                fontSize: "12px",
                color: activeTab === t.id ? (dm ? "#cccccc" : "#333") : (dm ? "#858585" : "#888"),
                borderBottom: activeTab === t.id ? "1px solid #007acc" : "1px solid transparent",
                background: activeTab === t.id ? (dm ? "#1e1e1e" : "#ffffff") : "transparent",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="flex items-center px-2 gap-1">
          <button
            onClick={onClose}
            className={`flex items-center justify-center rounded ${dm ? 'hover:bg-[#3c3c3c]' : 'hover:bg-[#e0e0e0]'}`}
            style={{ width: "20px", height: "20px", color: dm ? "#858585" : "#888" }}
            title="Close Panel"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Panel Content */}
      <div className="flex flex-col overflow-hidden" style={{ height: "200px" }}>
        {activeTab === "problems" && <ProblemsTab logs={compileLogs} circuit={circuitProblems} dm={dm} />}
        {activeTab === "output" && <OutputTab logs={compileLogs} isCompiling={isCompiling} />}
        {activeTab === "terminal" && <TerminalTab />}
        {activeTab === "serial" && <SerialMonitorTab />}
      </div>
    </div>
  );
}
