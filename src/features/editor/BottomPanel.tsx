import { useState, useEffect, useRef } from "react";
import {
  ChevronDown, ChevronUp,
  Send,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { parseSerialPlotterSeries, useSimulationStore } from "../../store/simulationStore";
import { BAUD_RATES } from "../../sim/serial";

export type PanelTab = "problems" | "output" | "serial" | "plotter" | "scope" | "multimeter";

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

const SERIES_COLORS = ["#f97316", "#06b6d4", "#22c55e", "#a855f7", "#eab308", "#ec4899"];

function SerialPlotterTab({ dm }: { dm: boolean }) {
  const serialLog = useSimulationStore((s) => s.serialLog);
  const clearSerial = useSimulationStore((s) => s.clearSerial);
  const { names, points } = parseSerialPlotterSeries(serialLog);

  let minV = Infinity;
  let maxV = -Infinity;
  for (const row of points) {
    for (const v of row) {
      if (Number.isFinite(v)) {
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
    }
  }
  if (!Number.isFinite(minV)) { minV = 0; maxV = 1023; }
  if (minV === maxV) { minV -= 1; maxV += 1; }

  const W = 640;
  const H = 132;
  const padY = 10;

  return (
    <div className="flex flex-col flex-1 min-h-0 p-2 gap-1.5" style={{ background: dm ? "#14171c" : "#fcfcfa" }}>
      <div className="flex items-center justify-between text-[11px] px-1">
        <div className="flex items-center gap-3 flex-wrap">
          {names.length === 0 ? (
            <span className={dm ? "text-[#94a3b8]" : "text-[#64748b]"}>Print numbers via Serial.println() (e.g. `val` or `a:10 b:20`) to plot live.</span>
          ) : (
            names.map((n, i) => (
              <span key={n} className="inline-flex items-center gap-1 font-mono" style={{ color: dm ? "#e2e8f0" : "#191e25" }}>
                <span style={{ width: 8, height: 8, borderRadius: 99, background: SERIES_COLORS[i % SERIES_COLORS.length], display: "inline-block" }} />
                {n}: {points[points.length - 1]?.[i] ?? "--"}
              </span>
            ))
          )}
        </div>
        <button onClick={clearSerial} className="px-2 py-0.5 rounded border text-[11px]" style={{ borderColor: dm ? "#334155" : "#d0d5d3", color: dm ? "#cbd5e1" : "#334155" }}>
          Clear
        </button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 rounded border" style={{ borderColor: dm ? "#272c35" : "#e1e3e2", background: dm ? "#0f1116" : "#ffffff" }}>
        <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke={dm ? "#1e293b" : "#f1f5f9"} strokeDasharray="4 4" />
        {names.map((_, sIdx) => {
          if (points.length < 2) return null;
          const d = points
            .map((row, idx) => {
              const v = row[sIdx];
              if (!Number.isFinite(v)) return null;
              const x = (idx / Math.max(1, points.length - 1)) * W;
              const y = H - padY - ((v - minV) / (maxV - minV)) * (H - padY * 2);
              return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .filter(Boolean)
            .join(" ");
          return <path key={sIdx} d={d} fill="none" stroke={SERIES_COLORS[sIdx % SERIES_COLORS.length]} strokeWidth="2" />;
        })}
        <text x="6" y="13" fontSize="10" fill={dm ? "#64748b" : "#94a3b8"} fontFamily="monospace">{maxV.toFixed(1)}</text>
        <text x="6" y={H - 4} fontSize="10" fill={dm ? "#64748b" : "#94a3b8"} fontFamily="monospace">{minV.toFixed(1)}</text>
      </svg>
    </div>
  );
}

function ScopeTab({ dm }: { dm: boolean }) {
  const scopeSamples = useSimulationStore((s) => s.scopeSamples);
  const [paused, setPaused] = useState(false);
  const [frozenSamples, setFrozenSamples] = useState<typeof scopeSamples | null>(null);
  const [zoomFactor, setZoomFactor] = useState(1);
  const [channels, setChannels] = useState<string[]>(["13", "9", "8", "A0"]);
  const visibleCount = Math.max(20, Math.round(180 / zoomFactor));
  const samples = (paused && frozenSamples ? frozenSamples : scopeSamples).slice(-visibleCount);
  const W = 640;
  const H = 128;

  const toggleCh = (ch: string) =>
    setChannels((prev) => (prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch].slice(0, 6)));

  return (
    <div className="flex flex-col flex-1 min-h-0 p-2 gap-1.5" style={{ background: dm ? "#14171c" : "#fcfcfa" }}>
      <div className="flex items-center justify-between gap-2 text-[11px] flex-wrap">
        <div className="flex items-center gap-1 flex-wrap">
          {["13", "11", "10", "9", "8", "2", "A0"].map((ch) => {
            const on = channels.includes(ch);
            return (
              <button
                key={ch}
                onClick={() => toggleCh(ch)}
                className="px-1.5 py-0.5 rounded border font-mono"
                style={{
                  borderColor: on ? "#c84b14" : (dm ? "#334155" : "#d0d5d3"),
                  background: on ? "rgba(200,75,20,0.14)" : "transparent",
                  color: dm ? "#e2e8f0" : "#191e25",
                }}
              >
                {ch.startsWith("A") ? ch : `D${ch}`}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 4].map((z) => (
            <button
              key={z}
              onClick={() => setZoomFactor(z)}
              className="px-1.5 py-0.5 rounded border font-mono"
              style={{
                borderColor: zoomFactor === z ? "#c84b14" : (dm ? "#334155" : "#d0d5d3"),
                color: dm ? "#e2e8f0" : "#191e25",
              }}
            >
              {z}×
            </button>
          ))}
          <button
            onClick={() => {
              if (paused) {
                setPaused(false);
                setFrozenSamples(null);
              } else {
                setFrozenSamples(scopeSamples);
                setPaused(true);
              }
            }}
            className="px-2 py-0.5 rounded border font-medium"
            style={{ borderColor: dm ? "#334155" : "#d0d5d3", color: dm ? "#e2e8f0" : "#191e25" }}
          >
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1 rounded border" style={{ borderColor: dm ? "#272c35" : "#e1e3e2", background: dm ? "#0f1116" : "#ffffff" }}>
        {channels.map((ch, idx) => {
          const laneH = H / Math.max(1, channels.length);
          const baseY = (idx + 1) * laneH - 6;
          const topY = idx * laneH + 6;
          const color = SERIES_COLORS[idx % SERIES_COLORS.length];
          const d = samples.length > 1
            ? samples
                .map((s, i) => {
                  const v = s.pins[ch] ?? 0;
                  const x = (i / Math.max(1, samples.length - 1)) * W;
                  const y = baseY - (Math.max(0, Math.min(5, v)) / 5) * (baseY - topY);
                  return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ")
            : "";
          return (
            <g key={ch}>
              <line x1="0" y1={baseY} x2={W} y2={baseY} stroke={dm ? "#1e293b" : "#f1f5f9"} />
              <text x="6" y={topY + 9} fontSize="10" fill={color} fontFamily="monospace">{ch.startsWith("A") ? ch : `D${ch}`}</text>
              {d && <path d={d} fill="none" stroke={color} strokeWidth="1.8" />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MultimeterTab({ dm }: { dm: boolean }) {
  const probePins = useSimulationStore((s) => s.probePins);
  const clearProbes = useSimulationStore((s) => s.clearProbes);
  const view = useSimulationStore((s) => s.view);
  const isRunning = useSimulationStore((s) => s.isRunning);

  const [red, black] = probePins;
  const redKey = red ? `${red.partId}:${red.pin}` : null;
  const blackKey = black ? `${black.partId}:${black.pin}` : null;
  const vRed = redKey ? (view.nodeVolts?.[redKey] ?? 0) : null;
  const vBlack = blackKey ? (view.nodeVolts?.[blackKey] ?? 0) : null;
  const netRed = redKey ? view.netIds?.[redKey] : undefined;
  const netBlack = blackKey ? view.netIds?.[blackKey] : undefined;
  const diff = vRed !== null && vBlack !== null ? vRed - vBlack : vRed;
  const sameNet = netRed !== undefined && netRed >= 0 && netRed === netBlack;

  return (
    <div className="flex flex-col flex-1 justify-between p-3 text-xs" style={{ color: dm ? "#e2e8f0" : "#191e25" }}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="px-3 py-2 rounded border font-mono" style={{ borderColor: dm ? "#334155" : "#d0d5d3", background: dm ? "#0f1116" : "#f8fafc" }}>
            <div className="text-[10px] opacity-70">DIFFERENTIAL VOLTAGE (V+ − V−)</div>
            <div className="text-xl font-bold tracking-tight" style={{ color: "#c84b14" }}>
              {!isRunning ? "STOPPED" : diff !== null ? `${diff.toFixed(2)} V` : "-- V"}
            </div>
          </div>
          <div className="px-3 py-2 rounded border font-mono" style={{ borderColor: dm ? "#334155" : "#d0d5d3", background: dm ? "#0f1116" : "#f8fafc" }}>
            <div className="text-[10px] opacity-70">CONTINUITY</div>
            <div className="text-sm font-semibold" style={{ color: sameNet ? "#16a34a" : (dm ? "#94a3b8" : "#64748b") }}>
              {red && black ? (sameNet ? "CONNECTED (0 Ω)" : "OPEN CIRCUIT") : "Pick 2 pins"}
            </div>
          </div>
        </div>
        <button onClick={clearProbes} className="px-2.5 py-1 rounded border text-xs" style={{ borderColor: dm ? "#334155" : "#d0d5d3" }}>
          Clear probes
        </button>
      </div>
      <div className="flex items-center gap-6 font-mono text-[11px] pt-2">
        <span>
          <strong style={{ color: "#dc2626" }}>Red (+):</strong>{" "}
          {red ? `${red.label || red.partId}:${red.pin} (${isRunning && vRed !== null ? `${vRed.toFixed(2)} V` : "--"})` : "Select Probe tool & click a pin"}
        </span>
        <span>
          <strong style={{ color: dm ? "#cbd5e1" : "#334155" }}>Black (−):</strong>{" "}
          {black ? `${black.label || black.partId}:${black.pin} (${isRunning && vBlack !== null ? `${vBlack.toFixed(2)} V` : "--"})` : "Click second pin for ground/ref"}
        </span>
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
    { id: "plotter", label: "Serial Plotter" },
    { id: "scope", label: "Oscilloscope" },
    { id: "multimeter", label: "Multimeter" },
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
        {activeTab === "plotter" && <SerialPlotterTab dm={dm} />}
        {activeTab === "scope" && <ScopeTab dm={dm} />}
        {activeTab === "multimeter" && <MultimeterTab dm={dm} />}
      </div>}
    </div>
  );
}
