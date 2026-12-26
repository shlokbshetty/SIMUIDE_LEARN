import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  Plus,
  RefreshCw,
} from "lucide-react";
import type { FileNode } from "./arduinoData";

interface SidebarProps {
  onOpenFile: (node: FileNode) => void;
  fileTree: FileNode[];
  onCreateFile: (name: string) => void;
  darkMode?: boolean;
}

function FileTreeNode({
  node,
  depth,
  onOpen,
}: {
  node: FileNode;
  depth: number;
  onOpen: (node: FileNode) => void;
}) {
  const [expanded, setExpanded] = useState(depth === 0 || depth === 1);

  const extColors: Record<string, string> = {
    ino: "#00979D",
    h: "#569CD6",
    cpp: "#CE9178",
    md: "#85C1E9",
    S: "#C586C0",
    asm: "#C586C0",
  };

  if (node.type === "folder") {
    return (
      <div>
        <button
          className="flex items-center w-full text-left hover:bg-[#2a2d2e] group"
          style={{ paddingLeft: `${depth * 12 + 8}px`, height: "22px" }}
          onClick={() => setExpanded(!expanded)}
        >
          <span style={{ color: "#858585", marginRight: "4px", flexShrink: 0 }}>
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
          <span style={{ marginRight: "5px", color: "#DCAD5B", flexShrink: 0 }}>
            {expanded ? <FolderOpen size={14} /> : <Folder size={14} />}
          </span>
          <span style={{ fontSize: "13px", color: "#cccccc" }}>{node.name}</span>
        </button>
        {expanded &&
          node.children?.map((child) => (
            <FileTreeNode key={child.id} node={child} depth={depth + 1} onOpen={onOpen} />
          ))}
      </div>
    );
  }

  const ext = node.extension || "";
  return (
    <button
      className="flex items-center w-full text-left hover:bg-[#2a2d2e] group"
      style={{ paddingLeft: `${depth * 12 + 8}px`, height: "22px" }}
      onClick={() => onOpen(node)}
    >
      <span style={{ marginRight: "5px", color: extColors[ext] || "#858585", flexShrink: 0 }}>
        <File size={14} />
      </span>
      <span style={{ fontSize: "13px", color: "#cccccc" }}>{node.name}</span>
      {ext === "ino" && (
        <span
          style={{ fontSize: "10px", color: "#00979D", marginLeft: "6px", opacity: 0.7 }}
        >
          ino
        </span>
      )}
    </button>
  );
}

function ExplorerPanel({
  onOpen,
  fileTree,
  onCreateFile,
}: {
  onOpen: (node: FileNode) => void;
  fileTree: FileNode[];
  onCreateFile: (name: string) => void;
}) {
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState("");

  const handleCreateFile = () => {
    const name = newFileName.trim();
    if (name) onCreateFile(name.includes('.') ? name : `${name}.ino`);
    setNewFileName("");
    setIsCreatingFile(false);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-1"
        style={{ borderBottom: "1px solid #1e1e1e" }}
      >
        <span style={{ fontSize: "11px", color: "#bbbbbb", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsCreatingFile(true)}
            className="flex items-center justify-center rounded hover:bg-[#3c3c3c]"
            style={{ width: "20px", height: "20px", color: "#858585" }}
            title="New File"
          >
            <Plus size={13} />
          </button>
          <button
            className="flex items-center justify-center rounded hover:bg-[#3c3c3c]"
            style={{ width: "20px", height: "20px", color: "#858585" }}
            title="Refresh"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>
      <div className="overflow-y-auto flex-1" style={{ scrollbarWidth: "thin", scrollbarColor: "#424242 transparent" }}>
        {isCreatingFile && (
          <div className="px-3 py-1 flex items-center gap-2" style={{ background: "#2a2d2e" }}>
            <File size={14} style={{ color: "#858585" }} />
            <input
              autoFocus
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFile();
                if (e.key === "Escape") setIsCreatingFile(false);
              }}
              onBlur={handleCreateFile}
              className="bg-transparent border-none outline-none text-[13px] text-[#cccccc] w-full"
              placeholder="filename.ino"
            />
          </div>
        )}
        {fileTree.map((node) => (
          <FileTreeNode key={node.id} node={node} depth={0} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}

export function Sidebar({ onOpenFile, fileTree, onCreateFile, darkMode = true }: SidebarProps) {
  const dm = darkMode;
  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{
        background: dm ? "#16213e" : "#f3f3f3",
        borderRight: dm ? "1px solid #0f3460" : "1px solid #d0d0d0",
        color: dm ? "#cccccc" : "#333333",
      }}
    >
      <ExplorerPanel onOpen={onOpenFile} fileTree={fileTree} onCreateFile={onCreateFile} />
    </div>
  );
}
