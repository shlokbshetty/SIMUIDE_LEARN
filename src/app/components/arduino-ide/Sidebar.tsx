import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  Plus,
  Download,
  Check,
  Puzzle,
  Cpu,
  BookOpen,
  Filter,
  Trash2,
  Pencil,
  Search,
  X,
} from "lucide-react";
import type { FileNode } from "./arduinoData";

const LIBRARIES = [
  { name: "Adafruit GFX Library", version: "1.11.9", description: "Graphics library for displays", installed: true },
  { name: "Servo", version: "1.2.1", description: "Control servo motors", installed: true },
];

const BOARD_PACKAGES = [
  { name: "Arduino AVR Boards", version: "1.8.6", boards: ["Uno", "Nano", "Mega"], installed: true },
  { name: "ESP32", version: "3.0.7", boards: ["ESP32 Dev Module"], installed: false },
];

interface SidebarProps {
  onOpenFile: (node: FileNode) => void;
  fileTree: FileNode[];
  /** Returns why the file can't be created, or null if it was. */
  onCreateFile: (name: string) => string | null;
  onDeleteFile: (id: string) => void;
  canDeleteFile: (id: string) => boolean;
  /** Returns why the file can't have that name, or null if it was renamed. */
  onRenameFile: (id: string, name: string) => string | null;
  darkMode?: boolean;
}

function FileTreeNode({
  node,
  depth,
  onOpen,
  onDelete,
  canDelete,
  onRename,
  dm,
}: {
  node: FileNode;
  depth: number;
  onOpen: (node: FileNode) => void;
  onDelete: (id: string) => void;
  canDelete: (id: string) => boolean;
  onRename: (id: string, name: string) => string | null;
  dm: boolean;
}) {
  const [expanded, setExpanded] = useState(depth === 0 || depth === 1);
  const [newName, setNewName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stopRenaming = () => { setNewName(null); setError(null); };
  const rename = () => {
    const problem = newName?.trim() ? onRename(node.id, newName) : null;
    if (problem) setError(problem);
    else stopRenaming();
  };

  const extColors: Record<string, string> = {
    ino: "#c84b14",
    h: "#14645d",
    cpp: "#435782",
    md: "#64748b",
    S: "#b45309",
    asm: "#b45309",
  };
  const rowHover = dm ? "hover:bg-white/5" : "hover:bg-[#eef0ef]";
  const textPrimary = dm ? "#e2e8f0" : "#191e25";
  const textMuted = dm ? "#94a3b8" : "#64748b";

  if (node.type === "folder") {
    return (
      <div>
        <button
          className={`flex items-center w-full text-left group ${rowHover}`}
          style={{ paddingLeft: `${depth * 12 + 8}px`, height: "24px" }}
          onClick={() => setExpanded(!expanded)}
        >
          <span style={{ color: textMuted, marginRight: "4px", flexShrink: 0 }}>
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
          <span style={{ marginRight: "5px", color: dm ? "#fb923c" : "#c84b14", flexShrink: 0 }}>
            {expanded ? <FolderOpen size={14} /> : <Folder size={14} />}
          </span>
          <span style={{ fontSize: "12.5px", fontWeight: 500, color: textPrimary }}>{node.name}</span>
        </button>
        {expanded &&
          node.children?.map((child) => (
            <FileTreeNode key={child.id} node={child} depth={depth + 1} onOpen={onOpen} onDelete={onDelete} canDelete={canDelete} onRename={onRename} dm={dm} />
          ))}
      </div>
    );
  }

  const ext = node.extension || "";
  if (newName !== null) {
    return (
      <div style={{ background: dm ? "#252a32" : "#eef0ef" }}>
        <div className="flex items-center" style={{ paddingLeft: `${depth * 12 + 8}px`, height: "24px" }}>
          <File size={14} style={{ marginRight: "5px", color: extColors[ext] || textMuted, flexShrink: 0 }} />
          <input
            autoFocus
            aria-label={`New name for ${node.name}`}
            value={newName}
            onFocus={(e) => e.target.setSelectionRange(0, node.name.lastIndexOf("."))}
            onChange={(e) => { setNewName(e.target.value); setError(null); }}
            onKeyDown={(e) => {
              if (e.key === "Enter") rename();
              if (e.key === "Escape") stopRenaming();
            }}
            onBlur={() => { if (error) stopRenaming(); else rename(); }}
            className="bg-transparent border-none outline-none text-[12.5px] w-full"
            style={{ color: textPrimary }}
          />
        </div>
        {error && (
          <div className="px-3 py-1" role="alert" style={{ width: 0, minWidth: "100%", fontSize: "11px", color: "#dc2626" }}>
            {error}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={`flex items-center group ${rowHover}`}>
      <button
        className="flex items-center flex-1 text-left"
        style={{ paddingLeft: `${depth * 12 + 8}px`, height: "24px", minWidth: 0 }}
        onClick={() => onOpen(node)}
      >
        <span style={{ marginRight: "5px", color: extColors[ext] || textMuted, flexShrink: 0 }}>
          <File size={14} />
        </span>
        <span style={{ fontSize: "12.5px", color: textPrimary }}>{node.name}</span>
        {ext === "ino" && (
          <span
            className="font-mono"
            style={{ fontSize: "10px", color: dm ? "#fb923c" : "#c84b14", marginLeft: "6px", opacity: 0.85 }}
          >
            ino
          </span>
        )}
      </button>
      <button
        onClick={() => setNewName(node.name)}
        className="px-1 flex-shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100"
        style={{ color: textMuted }}
        title={`Rename ${node.name}`}
      >
        <Pencil size={12} />
      </button>
      {canDelete(node.id) && (
        <button
          onClick={() => onDelete(node.id)}
          className="px-2 flex-shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100"
          style={{ color: textMuted }}
          title={`Delete ${node.name}`}
        >
          <Trash2 size={12} />
        </button>
      )}
    </div>
  );
}

function ExplorerPanel({
  onOpen,
  fileTree,
  onCreateFile,
  onDelete,
  canDelete,
  onRename,
  dm,
}: {
  onOpen: (node: FileNode) => void;
  fileTree: FileNode[];
  onCreateFile: (name: string) => string | null;
  onDelete: (id: string) => void;
  canDelete: (id: string) => boolean;
  onRename: (id: string, name: string) => string | null;
  dm: boolean;
}) {
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState("");

  const [error, setError] = useState<string | null>(null);

  const closeInput = () => {
    setNewFileName("");
    setError(null);
    setIsCreatingFile(false);
  };
  const handleCreateFile = () => {
    const problem = newFileName.trim() ? onCreateFile(newFileName) : null;
    if (problem) setError(problem);
    else closeInput();
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-1.5"
        style={{ borderBottom: dm ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e1e3e2" }}
      >
        <span style={{ fontSize: "11px", fontWeight: 700, color: dm ? "#cbd5e1" : "#475569", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsCreatingFile(true)}
            className={`flex items-center justify-center rounded ${dm ? "hover:bg-white/10" : "hover:bg-[#eef0ef]"}`}
            style={{ width: "22px", height: "22px", color: dm ? "#94a3b8" : "#475569" }}
            title="New File"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>
      <div className="overflow-y-auto flex-1 py-1">
        {isCreatingFile && (
          <div className="px-3 py-1 flex items-center gap-2" style={{ background: dm ? "#252a32" : "#eef0ef" }}>
            <File size={14} style={{ color: dm ? "#94a3b8" : "#64748b" }} />
            <input
              autoFocus
              value={newFileName}
              onChange={(e) => { setNewFileName(e.target.value); setError(null); }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFile();
                if (e.key === "Escape") closeInput();
              }}
              onBlur={() => { if (error) closeInput(); else handleCreateFile(); }}
              className="bg-transparent border-none outline-none text-[12.5px] w-full"
              style={{ color: dm ? "#f1f4f9" : "#191e25" }}
              placeholder="filename.h"
            />
          </div>
        )}
        {error && (
          <div className="px-3 py-1" role="alert" style={{ width: 0, minWidth: "100%", fontSize: "11px", color: "#dc2626", background: dm ? "#252a32" : "#fef2f2" }}>
            {error}
          </div>
        )}
        {fileTree.map((node) => (
          <FileTreeNode key={node.id} node={node} depth={0} onOpen={onOpen} onDelete={onDelete} canDelete={canDelete} onRename={onRename} dm={dm} />
        ))}
      </div>
    </div>
  );
}

// --- Search Panel ---
function SearchPanel() {
  const [query, setQuery] = useState("");
  const results = query
    ? [
        { file: "Blink.ino", line: 3, text: `  ${query} found in setup()` },
        { file: "SensorHub.ino", line: 17, text: `  ${query} usage detected` },
      ]
    : [];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-3 pt-2 pb-1" style={{ borderBottom: "1px solid #1e1e1e" }}>
        <span style={{ fontSize: "11px", color: "#bbbbbb", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Search
        </span>
      </div>
      <div className="px-2 pt-2">
        <div
          className="flex items-center gap-1 px-2"
          style={{ background: "#3c3c3c", border: "1px solid #555", height: "26px" }}
        >
          <Search size={12} style={{ color: "#858585" }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="flex-1 bg-transparent outline-none"
            style={{ fontSize: "13px", color: "#cccccc" }}
          />
          {query && (
            <button onClick={() => setQuery("")} style={{ color: "#858585" }}>
              <X size={12} />
            </button>
          )}
        </div>
      </div>
      <div className="overflow-y-auto flex-1 px-2 pt-2">
        {results.length > 0 ? (
          results.map((r, i) => (
            <div key={i} className="mb-1">
              <div style={{ fontSize: "12px", color: "#cccccc" }}>{r.file}</div>
              <div
                className="pl-2 hover:bg-[#2a2d2e] cursor-pointer"
                style={{ fontSize: "12px", color: "#858585" }}
              >
                <span style={{ color: "#888", marginRight: "6px" }}>{r.line}</span>
                {r.text}
              </div>
            </div>
          ))
        ) : query ? (
          <div style={{ fontSize: "12px", color: "#858585" }}>No results found.</div>
        ) : (
          <div style={{ fontSize: "12px", color: "#858585" }}>Type to search across files.</div>
        )}
      </div>
    </div>
  );
}

// --- Source Control ---
function SourceControlPanel() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-1"
        style={{ borderBottom: "1px solid #1e1e1e" }}
      >
        <span style={{ fontSize: "11px", color: "#bbbbbb", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Source Control
        </span>
      </div>
      <div className="px-3 pt-3">
        <div
          className="flex items-center gap-2 px-3"
          style={{ background: "#3c3c3c", border: "1px solid #555", height: "28px" }}
        >
          <input
            placeholder="Message (Ctrl+Enter to commit)"
            className="flex-1 bg-transparent outline-none"
            style={{ fontSize: "12px", color: "#cccccc" }}
          />
        </div>
        <div className="mt-2">
          <div style={{ fontSize: "11px", color: "#bbbbbb", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Changes (3)
          </div>
          {["Blink.ino", "SensorHub.ino", "config.h"].map((f, i) => (
            <div
              key={i}
              className="flex items-center justify-between px-2 py-0.5 hover:bg-[#2a2d2e] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <File size={12} style={{ color: "#858585" }} />
                <span style={{ fontSize: "12px", color: "#cccccc" }}>{f}</span>
              </div>
              <span style={{ fontSize: "11px", color: i === 2 ? "#73C991" : "#e2c08d" }}>
                {i === 2 ? "U" : "M"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Extensions / Libraries ---
function LibrariesPanel() {
  const [query, setQuery] = useState("");
  const filtered = LIBRARIES.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) ||
      l.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-1"
        style={{ borderBottom: "1px solid #1e1e1e" }}
      >
        <span style={{ fontSize: "11px", color: "#bbbbbb", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Library Manager
        </span>
        <button style={{ color: "#858585" }} title="Filter">
          <Filter size={13} />
        </button>
      </div>
      <div className="px-2 pt-2">
        <div
          className="flex items-center gap-1 px-2"
          style={{ background: "#3c3c3c", border: "1px solid #555", height: "26px" }}
        >
          <Search size={12} style={{ color: "#858585" }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search libraries..."
            className="flex-1 bg-transparent outline-none"
            style={{ fontSize: "13px", color: "#cccccc" }}
          />
        </div>
      </div>
      <div className="overflow-y-auto flex-1 px-2 pt-2" style={{ scrollbarWidth: "thin", scrollbarColor: "#424242 transparent" }}>
        {filtered.map((lib, i) => (
          <div
            key={i}
            className="p-2 mb-1 hover:bg-[#2a2d2e] cursor-pointer rounded"
            style={{ borderBottom: "1px solid #2a2d2e" }}
          >
            <div className="flex items-center justify-between">
              <span style={{ fontSize: "13px", color: "#cccccc" }}>{lib.name}</span>
              <div className="flex items-center gap-1">
                <span style={{ fontSize: "11px", color: "#858585" }}>v{lib.version}</span>
                {lib.installed ? (
                  <span
                    className="flex items-center gap-0.5 px-1.5 py-0.5 rounded"
                    style={{ background: "rgba(0,151,157,0.15)", fontSize: "11px", color: "#00979D" }}
                  >
                    <Check size={10} /> Installed
                  </span>
                ) : (
                  <button
                    className="flex items-center gap-0.5 px-1.5 py-0.5 rounded"
                    style={{ background: "#007acc", fontSize: "11px", color: "white" }}
                  >
                    <Download size={10} /> Install
                  </button>
                )}
              </div>
            </div>
            <p style={{ fontSize: "11px", color: "#858585", marginTop: "2px" }}>{lib.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Board Manager ---
function BoardManagerPanel() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-1"
        style={{ borderBottom: "1px solid #1e1e1e" }}
      >
        <span style={{ fontSize: "11px", color: "#bbbbbb", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Board Manager
        </span>
      </div>
      <div className="px-2 pt-2">
        <div
          className="flex items-center gap-1 px-2"
          style={{ background: "#3c3c3c", border: "1px solid #555", height: "26px" }}
        >
          <Search size={12} style={{ color: "#858585" }} />
          <input
            placeholder="Search boards..."
            className="flex-1 bg-transparent outline-none"
            style={{ fontSize: "13px", color: "#cccccc" }}
          />
        </div>
      </div>
      <div className="overflow-y-auto flex-1 px-2 pt-2" style={{ scrollbarWidth: "thin", scrollbarColor: "#424242 transparent" }}>
        {BOARD_PACKAGES.map((pkg, i) => (
          <div
            key={i}
            className="p-2 mb-1 hover:bg-[#2a2d2e] cursor-pointer"
            style={{ borderBottom: "1px solid #2a2d2e" }}
          >
            <div className="flex items-center justify-between">
              <span style={{ fontSize: "13px", color: "#cccccc" }}>{pkg.name}</span>
              {pkg.installed ? (
                <span
                  className="flex items-center gap-0.5 px-1.5 py-0.5 rounded"
                  style={{ background: "rgba(0,151,157,0.15)", fontSize: "11px", color: "#00979D" }}
                >
                  <Check size={10} /> Installed
                </span>
              ) : (
                <button
                  className="flex items-center gap-0.5 px-1.5 py-0.5 rounded"
                  style={{ background: "#007acc", fontSize: "11px", color: "white" }}
                >
                  <Download size={10} /> Install
                </button>
              )}
            </div>
            <p style={{ fontSize: "11px", color: "#858585", marginTop: "2px" }}>
              v{pkg.version} · Boards: {pkg.boards.join(", ")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Sidebar({ onOpenFile, fileTree, onCreateFile, onDeleteFile, canDeleteFile, onRenameFile, darkMode = false }: SidebarProps) {
  const dm = darkMode;
  return (
    <div
      className="studio-files flex flex-col h-full overflow-hidden w-[220px] shrink-0"
      style={{
        background: dm ? "#1f232a" : "#fcfcfa",
        borderRight: dm ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e1e3e2",
        color: dm ? "#e2e8f0" : "#191e25",
      }}
    >
      <ExplorerPanel onOpen={onOpenFile} fileTree={fileTree} onCreateFile={onCreateFile} onDelete={onDeleteFile} canDelete={canDeleteFile} onRename={onRenameFile} dm={dm} />
    </div>
  );
}
