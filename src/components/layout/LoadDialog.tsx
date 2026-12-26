import { useState, useEffect } from "react";
import { FolderOpen, RefreshCw, Trash2, X } from "lucide-react";
import { listCircuits, deleteCircuit } from "../../api/circuits";
import type { CircuitSummary } from "../../api/circuits";

interface LoadDialogProps {
  open: boolean;
  onClose: () => void;
  onLoad: (id: string) => void;
  darkMode?: boolean;
}

export default function LoadDialog({ open, onClose, onLoad, darkMode = false }: LoadDialogProps) {
  const dm = darkMode;
  const [circuits, setCircuits] = useState<CircuitSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    fetchList();
  }, [open]);

  const fetchList = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listCircuits();
      setCircuits(res.circuits);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this circuit permanently?")) return;
    try {
      await deleteCircuit(id);
      setCircuits((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`border rounded-xl shadow-2xl w-[520px] max-w-[92vw] max-h-[72vh] flex flex-col overflow-hidden ${
          dm ? "bg-[#1f232a] border-white/15 text-[#f1f4f9]" : "bg-white border-[#e1e3e2] text-[#191e25]"
        }`}
      >
        <div className={`flex items-center justify-between px-5 py-3.5 border-b ${dm ? "border-white/10" : "border-[#e1e3e2]"}`}>
          <h2 className="text-sm font-bold flex items-center gap-2" style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>
            <FolderOpen size={15} className="text-[#c84b14]" />
            Load Cloud Circuit
          </h2>
          <button
            onClick={onClose}
            className="opacity-60 hover:opacity-100 p-1 rounded"
            title="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {loading && (
            <div className={`text-xs text-center py-10 ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}>
              Loading saved circuits...
            </div>
          )}

          {error && (
            <div className={`text-xs border rounded-lg px-3 py-2 mb-3 ${dm ? "text-red-300 bg-red-500/10 border-red-500/30" : "text-red-700 bg-red-50 border-red-200"}`}>
              {error}
            </div>
          )}

          {!loading && circuits.length === 0 && !error && (
            <div className={`text-xs text-center py-10 ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}>
              No saved cloud circuits yet.
            </div>
          )}

          {!loading &&
            circuits.map((c) => (
              <div
                key={c._id}
                className={`flex items-center justify-between px-3 py-2.5 mb-2 rounded-lg border transition-colors cursor-pointer group ${
                  dm ? "bg-[#252a32] border-white/10 hover:border-[#f65b17]" : "bg-[#fcfcfa] border-[#e1e3e2] hover:border-[#c84b14]"
                }`}
                onClick={() => {
                  onLoad(c._id);
                  onClose();
                }}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{c.projectName}</div>
                  <div className={`text-[11px] font-mono mt-0.5 flex items-center gap-2 ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}>
                    <span>{c.componentCount} components</span>
                    <span>·</span>
                    <span>{new Date(c.updatedAt).toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(c._id);
                  }}
                  title="Delete circuit"
                  className="text-[#94a3b8] hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 ml-2 p-1"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
        </div>

        <div className={`px-5 py-3 border-t flex justify-between items-center ${dm ? "border-white/10 bg-[#181b20]" : "border-[#e1e3e2] bg-[#fcfcfa]"}`}>
          <button
            onClick={fetchList}
            disabled={loading}
            className={`flex items-center gap-1.5 text-xs font-medium disabled:opacity-50 ${dm ? "text-[#94a3b8] hover:text-white" : "text-[#64748b] hover:text-[#191e25]"}`}
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            onClick={onClose}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
              dm ? "border-white/15 bg-[#252a32] hover:bg-white/10 text-[#f1f4f9]" : "border-[#d0d5d3] bg-white hover:bg-[#eef0ef] text-[#191e25]"
            }`}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
