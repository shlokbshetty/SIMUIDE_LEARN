import { useState, useEffect, useRef } from "react";
import {
  ChevronDown, ChevronUp,
  Pause, Play,
  Send,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Wrench,
  ZoomIn, ZoomOut,
} from "lucide-react";
import { isCompileError } from "../../../agent/toolkit/build";
import { useSimulationStore } from "../../store/simulationStore";
import { UNO_DIGITAL } from "../../sim/parts";
import { BAUD_RATES } from "../../sim/serial";
import type { LogicCapture } from "../../sim/logicCapture";
import { extractPlotSeries } from "./serialPlotter";
import {
  buildLogicPath,
  cyclesOfMs,
  DEFAULT_LOGIC_CHANNELS,
  DEFAULT_TIMEBASE_MS,
  describeTrace,
  formatTimebase,
  stepTimebase,
  viewEnd,
} from "./logicAnalyzer";

type PanelTab = "problems" | "output" | "serial" | "plotter" | "logic";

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
  /** Ask Pico to fix the compiler errors. */
  onFixBuild?: () => void;
}

const LEVEL_COLOR = { error: "#F44747", warning: "#cca700", info: "#3794ff" } as const;

const isProblem = (log: { type: string }) => log.type === 'error' || log.type === 'warning';

/** Offered when the last build failed because of the sketch, not because of a missing port or server. */
function FixWithPico({ logs, isCompiling, onFix, dm }: { logs: { type: string; text: string }[]; isCompiling: boolean; onFix?: () => void; dm: boolean }) {
  const errors = logs.filter((l) => l.type === "error" && isCompileError(l.text)).length;
  if (!onFix || errors === 0) return null;
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 flex-shrink-0" style={{ borderBottom: `1px solid ${dm ? "rgba(255,255,255,0.1)" : "#e1e3e2"}` }}>
      <span style={{ fontSize: "12px", color: dm ? "#94a3b8" : "#64748b" }}>
        {errors === 1 ? "1 compiler error" : `${errors} compiler errors`}
      </span>
      <button
        onClick={onFix}
        disabled={isCompiling}
        className="flex items-center gap-1 px-3 py-1 rounded-md disabled:opacity-45 font-semibold"
        style={{ background: "#c84b14", color: "white", fontSize: "12px" }}
      >
        <Wrench size={12} /> Fix with Pico
      </button>
    </div>
  );
}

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

function SerialPlotterTab({ dm }: { dm: boolean }) {
  const { serialLog, clearSerial } = useSimulationStore();
  const [paused, setPaused] = useState(false);
  const [frozenLog, setFrozenLog] = useState(serialLog);

  const sourceLog = paused ? frozenLog : serialLog;
  const plot = extractPlotSeries(sourceLog, 120);

  const controlBg = dm ? "#1f232a" : "#fcfcfa";
  const borderCol = dm ? "rgba(255,255,255,0.1)" : "#e1e3e2";
  const textCol = dm ? "#e2e8f0" : "#191e25";
  const mutedCol = dm ? "#94a3b8" : "#64748b";
  const gridCol = dm ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const width = 640;
  const height = 140;
  const padX = 38;
  const padY = 12;
  const chartW = width - padX - 10;
  const chartH = height - padY * 2;
  const span = plot.max - plot.min || 1;

  const togglePause = () => {
    setPaused((prev) => {
      if (!prev) setFrozenLog(serialLog);
      return !prev;
    });
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div
        className="flex items-center gap-2 px-3 py-1.5 flex-shrink-0"
        style={{ borderBottom: `1px solid ${borderCol}`, background: controlBg }}
      >
        <button
          onClick={togglePause}
          className={`flex items-center gap-1 px-2 py-0.5 rounded border ${dm ? "border-white/15 hover:bg-white/10" : "border-[#d0d5d3] hover:bg-[#eef0ef]"}`}
          style={{ fontSize: "11px", color: textCol }}
        >
          {paused ? <Play size={11} /> : <Pause size={11} />}
          {paused ? "Resume" : "Pause"}
        </button>
        <div className="flex items-center gap-3 overflow-x-auto">
          {plot.series.map((s) => {
            const latest = [...s.values].reverse().find((v) => Number.isFinite(v));
            return (
              <span key={s.name} className="flex items-center gap-1 whitespace-nowrap" style={{ fontSize: "11px", color: textCol }}>
                <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color, display: "inline-block" }} />
                {s.name}: <strong>{latest !== undefined ? latest.toFixed(2).replace(/\.00$/, "") : "—"}</strong>
              </span>
            );
          })}
        </div>
        <div className="flex-1" />
        <button
          onClick={() => { clearSerial(); setFrozenLog([]); }}
          className={`flex items-center gap-1 px-2 py-0.5 rounded ${dm ? "hover:bg-white/10" : "hover:bg-[#eef0ef]"}`}
          style={{ fontSize: "11px", color: mutedCol }}
          title="Clear"
        >
          <Trash2 size={12} /> Clear
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center overflow-hidden px-2 py-1">
        {plot.series.length === 0 ? (
          <span style={{ fontSize: "12px", color: mutedCol }}>
            Print numbers from your sketch (e.g. <code>Serial.println(analogRead(A0))</code> or <code>temp:24.5,hum:60</code>) to plot live data.
          </span>
        ) : (
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none" role="img" aria-label="Serial Plotter chart">
            {[0, 0.5, 1].map((t) => {
              const y = padY + t * chartH;
              const val = plot.max - t * span;
              return (
                <g key={t}>
                  <line x1={padX} y1={y} x2={width - 10} y2={y} stroke={gridCol} strokeWidth="1" />
                  <text x={padX - 4} y={y + 3} textAnchor="end" fontSize="9" fill={mutedCol} fontFamily="monospace">
                    {val.toFixed(1).replace(/\.0$/, "")}
                  </text>
                </g>
              );
            })}
            {plot.series.map((s) => {
              const count = Math.max(1, s.values.length - 1);
              const d = s.values
                .map((v, idx) => {
                  if (!Number.isFinite(v)) return null;
                  const x = padX + (idx / count) * chartW;
                  const y = padY + ((plot.max - v) / span) * chartH;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .filter((pt): pt is string => pt !== null)
                .join(" ");
              return <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2" points={d} vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
        )}
      </div>
    </div>
  );
}

/** Grid lines that split the visible time into ten. */
const DIVISIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function LogicAnalyzerTab({ dm }: { dm: boolean }) {
  const { logic, clearLogic } = useSimulationStore();
  const [channels, setChannels] = useState<string[]>(DEFAULT_LOGIC_CHANNELS);
  const [timebase, setTimebase] = useState(DEFAULT_TIMEBASE_MS);
  const [paused, setPaused] = useState(false);
  const [frozen, setFrozen] = useState<LogicCapture | null>(null);

  const source = paused ? frozen : logic;
  const traces = channels.flatMap((pin) => {
    const trace = source?.trace(pin);
    return trace ? [{ pin, trace }] : [];
  });
  const span = cyclesOfMs(timebase);
  const end = source ? viewEnd(traces.map((t) => t.trace), source.now, span) : 0;
  const controlBg = dm ? "#1f232a" : "#fcfcfa";
  const borderCol = dm ? "rgba(255,255,255,0.1)" : "#e1e3e2";
  const textCol = dm ? "#e2e8f0" : "#191e25";
  const mutedCol = dm ? "#94a3b8" : "#64748b";
  const rowBg = dm ? "rgba(255,255,255,0.03)" : "#f8fafc";
  const gridCol = dm ? "rgba(255,255,255,0.08)" : "#e5e7eb";

  const toggleChannel = (pin: string) => {
    setChannels((prev) => (prev.includes(pin) ? prev.filter((c) => c !== pin) : [...prev, pin].sort((a, b) => Number(a) - Number(b))));
  };

  const togglePause = () => {
    setFrozen(paused ? null : logic?.snapshot() ?? null);
    setPaused(!paused);
  };

  const zoomButton = (label: string, direction: -1 | 1, Icon: typeof ZoomIn) => (
    <button
      onClick={() => setTimebase(stepTimebase(timebase, direction))}
      disabled={stepTimebase(timebase, direction) === timebase}
      aria-label={label}
      title={label}
      className={`p-1 rounded disabled:opacity-40 ${dm ? "hover:bg-white/10" : "hover:bg-[#eef0ef]"}`}
      style={{ color: textCol }}
    >
      <Icon size={12} />
    </button>
  );

  const traceColors = ["#c84b14", "#2563eb", "#16a34a", "#9333ea", "#ca8a04", "#0891b2"];

  return (
    <div className="flex flex-col flex-1 overflow-hidden" style={{ scrollbarColor: `${mutedCol} transparent` }}>
      <div
        className="flex items-center gap-1.5 px-3 py-1.5 flex-shrink-0 overflow-x-auto"
        style={{ borderBottom: `1px solid ${borderCol}`, background: controlBg }}
      >
        <button
          onClick={togglePause}
          className={`flex items-center gap-1 px-2 py-0.5 rounded border whitespace-nowrap ${dm ? "border-white/15 hover:bg-white/10" : "border-[#d0d5d3] hover:bg-[#eef0ef]"}`}
          style={{ fontSize: "11px", color: textCol }}
        >
          {paused ? <Play size={11} /> : <Pause size={11} />}
          {paused ? "Resume" : "Pause"}
        </button>
        <div className="flex items-center shrink-0 rounded border" style={{ borderColor: borderCol }}>
          {zoomButton("Show more time", 1, ZoomOut)}
          <span className="font-mono text-[10.5px] w-[46px] text-center whitespace-nowrap" style={{ color: textCol }} title="Time shown">
            {formatTimebase(timebase)}
          </span>
          {zoomButton("Show less time", -1, ZoomIn)}
        </div>
        {UNO_DIGITAL.map((pin) => {
          const on = channels.includes(pin);
          return (
            <button
              key={pin}
              onClick={() => toggleChannel(pin)}
              aria-pressed={on}
              className="px-1.5 py-0.5 rounded font-mono text-[10.5px] border"
              style={{
                background: on ? "#c84b14" : "transparent",
                borderColor: on ? "#c84b14" : borderCol,
                color: on ? "#ffffff" : mutedCol,
              }}
            >
              D{pin}
            </button>
          );
        })}
        <div className="flex-1" />
        <button
          onClick={() => { clearLogic(); setFrozen(null); }}
          className={`flex items-center gap-1 px-2 py-0.5 rounded whitespace-nowrap ${dm ? "hover:bg-white/10" : "hover:bg-[#eef0ef]"}`}
          style={{ fontSize: "11px", color: mutedCol }}
          title="Clear"
        >
          <Trash2 size={12} /> Clear
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-1.5 space-y-1.5">
        {channels.length === 0 ? (
          <div className="py-6 text-center text-[12px]" style={{ color: mutedCol }}>Select one or more digital pins above to inspect waveforms.</div>
        ) : !source ? (
          <div className="py-6 text-center text-[12px]" style={{ color: mutedCol }}>
            {paused ? "Paused. Resume to see the latest pin activity." : "Start the simulation to capture digital pin waveforms, frequencies and duty cycles."}
          </div>
        ) : (
          traces.map(({ pin, trace }, idx) => {
            const color = traceColors[idx % traceColors.length];
            return (
              <div key={pin} className="flex items-center gap-2 px-2 py-1 rounded" style={{ background: rowBg, border: `1px solid ${borderCol}` }}>
                <span className="font-mono text-[11px] font-semibold w-[36px] shrink-0" style={{ color }}>D{pin}</span>
                <svg viewBox="0 0 560 22" className="flex-1 h-[22px]" preserveAspectRatio="none" role="img" aria-label={`Waveform for pin D${pin}`}>
                  {DIVISIONS.map((n) => (
                    <line key={n} x1={n * 56} x2={n * 56} y1="0" y2="22" stroke={gridCol} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  ))}
                  <path fill="none" stroke={color} strokeWidth="1.5" d={buildLogicPath(trace, end - span, end, 560, 22)} vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="font-mono text-[10.5px] w-[104px] text-right shrink-0" style={{ color: mutedCol }}>
                  {describeTrace(trace, source.now)}
                </span>
              </div>
            );
          })
        )}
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
  onFixBuild,
}: BottomPanelProps) {

  const dm = darkMode;
  const problemCount = circuitProblems.length + compileLogs.filter(isProblem).length;

  const tabs: { id: PanelTab; label: string }[] = [
    { id: "problems", label: problemCount ? `Problems (${problemCount})` : "Problems" },
    { id: "output", label: "Output" },
    { id: "serial", label: "Serial Monitor" },
    { id: "plotter", label: "Serial Plotter" },
    { id: "logic", label: "Logic Analyzer" },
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
        {(activeTab === "problems" || activeTab === "output") && (
          <FixWithPico logs={compileLogs} isCompiling={isCompiling} onFix={onFixBuild} dm={dm} />
        )}
        {activeTab === "problems" && <ProblemsTab logs={compileLogs} circuit={circuitProblems} dm={dm} />}
        {activeTab === "output" && <OutputTab logs={compileLogs} isCompiling={isCompiling} dm={dm} />}
        {activeTab === "serial" && <SerialMonitorTab dm={dm} />}
        {activeTab === "plotter" && <SerialPlotterTab dm={dm} />}
        {activeTab === "logic" && <LogicAnalyzerTab dm={dm} />}
      </div>}
    </div>
  );
}
