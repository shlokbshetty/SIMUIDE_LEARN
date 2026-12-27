import { useState, useEffect } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { listCircuits, deleteCircuit } from "../../api/circuits";
import type { CircuitSummary } from "../../api/circuits";
import { Dialog } from "./HelpDialogs";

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
    <Dialog title="Load Cloud Circuit" onClose={onClose} darkMode={dm}>
      <div className="max-h-[50vh] overflow-y-auto">
        {loading && (
          <div role="status" className={`text-xs text-center py-10 ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}>
            Loading saved circuits...
          </div>
        )}

        {error && (
          <div role="alert" className={`text-xs border rounded-lg px-3 py-2 mb-3 ${dm ? "text-red-300 bg-red-500/10 border-red-500/30" : "text-red-700 bg-red-50 border-red-200"}`}>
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
              className={`flex items-center mb-2 rounded-lg border transition-colors group ${
                dm ? "bg-[#252a32] border-white/10 hover:border-[#f65b17]" : "bg-[#fcfcfa] border-[#e1e3e2] hover:border-[#c84b14]"
              }`}
            >
              <button
                type="button"
                className="flex-1 min-w-0 px-3 py-2.5 text-left"
                onClick={() => {
                  onLoad(c._id);
                  onClose();
                }}
              >
                <span className="block text-sm font-semibold truncate">{c.projectName}</span>
                <span className={`text-[11px] font-mono mt-0.5 flex items-center gap-2 ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}>
                  <span>{c.componentCount} components</span>
                  <span>·</span>
                  <span>{new Date(c.updatedAt).toLocaleString()}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(c._id)}
                title={`Delete ${c.projectName}`}
                className={`hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 mx-2 p-1 ${dm ? "text-[#94a3b8]" : "text-[#64748b]"}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
      </div>

      <div className="mt-3 flex justify-between items-center">
        <button
          type="button"
          onClick={fetchList}
          disabled={loading}
          className={`flex items-center gap-1.5 text-xs font-medium disabled:opacity-50 ${dm ? "text-[#94a3b8] hover:text-white" : "text-[#64748b] hover:text-[#191e25]"}`}
        >
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
        <button
          type="button"
          onClick={onClose}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
            dm ? "border-white/15 bg-[#252a32] hover:bg-white/10 text-[#f1f4f9]" : "border-[#d0d5d3] bg-white hover:bg-[#eef0ef] text-[#191e25]"
          }`}
        >
          Cancel
        </button>
      </div>
    </Dialog>
  );
}
