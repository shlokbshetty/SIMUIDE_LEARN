import { useEffect } from "react";
import { Check, ChevronDown, ChevronUp, Cpu, RefreshCw, Terminal, Upload, Wrench, X } from "lucide-react";
import { useArduinoStore } from "../../store/arduinoStore";
import { KNOWN_BOARDS } from "../../api/arduino";
import { sketchFilesForBuild } from "../../project/projectStore";

/**
 * Arduino-specific toolbar: board selector, port selector, compile, upload.
 * Sits above the Monaco editor in IDE view.
 */
export default function ArduinoToolbar({ darkMode = false }: { darkMode?: boolean }) {
  const dm = darkMode;
  const {
    selectedBoard,
    setSelectedBoard,
    ports,
    selectedPort,
    setSelectedPort,
    portsLoading,
    refreshPorts,
    compileStatus,
    uploadStatus,
    consoleOpen,
    toggleConsole,
    compile,
    upload,
  } = useArduinoStore();

  const isCompiling = compileStatus === "running";
  const isUploading = uploadStatus === "running";
  const busy = isCompiling || isUploading;

  useEffect(() => {
    refreshPorts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const badge = isCompiling
    ? { label: "Compiling...", cls: dm ? "text-[#facc15]" : "text-[#b45309]", icon: <RefreshCw size={12} className="animate-spin" /> }
    : isUploading
      ? { label: "Uploading...", cls: dm ? "text-[#facc15]" : "text-[#b45309]", icon: <RefreshCw size={12} className="animate-spin" /> }
      : compileStatus === "success" && uploadStatus !== "error"
        ? { label: "Ready", cls: dm ? "text-[#4ade80]" : "text-[#15803d]", icon: <Check size={12} /> }
        : compileStatus === "error" || uploadStatus === "error"
          ? { label: "Error", cls: dm ? "text-[#f87171]" : "text-[#b91c1c]", icon: <X size={12} /> }
          : { label: "Idle", cls: dm ? "text-[#94a3b8]" : "text-[#64748b]", icon: <span className="w-2 h-2 rounded-full bg-current inline-block" /> };

  const selectClass = dm
    ? "px-2 py-1 text-xs rounded-md bg-[#252a32] border border-white/15 text-[#e2e8f0] focus:outline-none focus:border-[#f65b17] disabled:opacity-50 cursor-pointer"
    : "px-2 py-1 text-xs rounded-md bg-white border border-[#d0d5d3] text-[#191e25] focus:outline-none focus:border-[#c84b14] disabled:opacity-50 cursor-pointer";

  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1.5 border-b shrink-0 overflow-x-auto ${
        dm ? "bg-[#1f232a] border-white/10" : "bg-[#fcfcfa] border-[#e1e3e2]"
      }`}
    >
      <span className={`flex items-center gap-1 text-xs font-bold shrink-0 select-none ${dm ? "text-[#ff8e5c]" : "text-[#c84b14]"}`}>
        <Cpu size={13} /> <span className="hidden xl:inline">Arduino</span>
      </span>

      <div className={`w-px h-4 shrink-0 ${dm ? "bg-white/10" : "bg-[#e1e3e2]"}`} />

      <div className="flex items-center gap-1 shrink-0">
        <label className={`text-[10px] font-semibold uppercase tracking-wide select-none ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}>Board</label>
        <select
          value={selectedBoard.fqbn}
          onChange={(e) => {
            const board = KNOWN_BOARDS.find((b) => b.fqbn === e.target.value);
            if (board) setSelectedBoard(board);
          }}
          disabled={busy}
          className={`${selectClass} max-w-[132px]`}
        >
          {KNOWN_BOARDS.map((b) => (
            <option key={b.fqbn} value={b.fqbn}>{b.name}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <label className={`text-[10px] font-semibold uppercase tracking-wide select-none ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}>Port</label>
        <select
          value={selectedPort}
          onChange={(e) => setSelectedPort(e.target.value)}
          disabled={busy || ports.length === 0}
          className={`${selectClass} max-w-[128px]`}
        >
          {ports.length === 0 ? (
            <option value="">No ports</option>
          ) : (
            ports.map((p) => (
              <option key={p.address} value={p.address}>
                {p.address} {p.label !== p.address ? `(${p.label})` : ""}
              </option>
            ))
          )}
        </select>
        <button
          onClick={refreshPorts}
          disabled={portsLoading || busy}
          title="Refresh serial ports"
          className={`p-1.5 rounded-md border transition-colors disabled:opacity-40 ${
            dm ? "border-white/10 text-[#94a3b8] hover:text-white hover:bg-white/10" : "border-[#e1e3e2] bg-white text-[#64748b] hover:text-[#191e25]"
          }`}
        >
          <RefreshCw size={12} className={portsLoading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className={`w-px h-4 shrink-0 ${dm ? "bg-white/10" : "bg-[#e1e3e2]"}`} />

      <button
        onClick={() => compile(sketchFilesForBuild())}
        disabled={busy}
        title="Compile sketch (verify only)"
        className={`flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-md border shrink-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          dm ? "bg-[#252a32] border-white/15 text-[#f1f4f9] hover:bg-white/10" : "bg-white border-[#d0d5d3] text-[#191e25] hover:bg-[#eef0ef]"
        }`}
      >
        <Wrench size={12} />
        {isCompiling ? "Compiling..." : "Compile"}
      </button>

      <button
        onClick={() => upload(sketchFilesForBuild())}
        disabled={busy || !selectedPort}
        title={!selectedPort ? "Select a port first" : "Compile and upload to board"}
        className="flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-md shrink-0 bg-[#14645d] hover:bg-[#10534d] text-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
      >
        <Upload size={12} />
        {isUploading ? "Uploading..." : "Upload"}
      </button>

      <div className="flex-1" />

      <span className={`text-xs font-medium font-mono flex items-center gap-1 shrink-0 ${badge.cls}`}>
        {badge.icon}
        <span className="hidden xl:inline">{badge.label}</span>
      </span>

      <button
        onClick={toggleConsole}
        title={consoleOpen ? "Hide output console" : "Show output console"}
        className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md border shrink-0 transition-colors ${
          dm ? "bg-[#252a32] border-white/10 text-[#cbd5e1] hover:bg-white/10" : "bg-white border-[#e1e3e2] text-[#475569] hover:text-[#191e25]"
        }`}
      >
        <Terminal size={12} />
        <span>Console</span>
        {consoleOpen ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
      </button>
    </div>
  );
}
