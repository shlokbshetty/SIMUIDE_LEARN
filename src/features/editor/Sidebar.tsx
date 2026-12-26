import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  Plus,
  Trash2,
  Pencil,
} from "lucide-react";
import type { FileNode } from "./types";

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
