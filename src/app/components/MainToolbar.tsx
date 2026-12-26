import {
  FolderOpen, Save, CheckCircle, Upload, Bug, MousePointer2,
  Pencil, Hand, ZoomIn, ZoomOut, Undo2, Redo2, Trash2,
  Play, FilePlus, Maximize2, RotateCw
} from 'lucide-react';

type ActiveView = 'simulation' | 'code-editor';

interface MainToolbarProps {
  activeTool: string;
  onToolChange: (tool: string) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onRotate?: () => void;
  onResetView: () => void;
  onSimulate?: () => void;
  isSimulating?: boolean;
  onVerify?: () => void;
  onUpload?: () => void;
  onDebug?: () => void;
  onNewProject?: () => void;
  onOpenProject?: () => void;
  onSaveProject?: () => void;
  darkMode?: boolean;
  boardName?: string;
  activeView?: ActiveView;
}

function ToolButton({
  tool,
  activeTool,
  onClick,
  title,
  children,
  disabled = false,
  darkMode = false,
}: {
  tool?: string;
  activeTool?: string;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
  darkMode?: boolean;
}) {
  const isActive = tool && activeTool === tool;
  const dm = darkMode;
  return (
    <button
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`
        flex items-center gap-1.5 px-2.5 h-[30px] rounded-md text-[12px] font-medium transition-all duration-100
        ${disabled ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer'}
        ${isActive
          ? dm
            ? 'bg-[#c84b14] border border-[#c84b14] text-white shadow-sm'
            : 'bg-[#191e25] border border-[#191e25] text-white shadow-sm'
          : disabled
            ? dm ? 'text-[#64748b]' : 'text-[#94a3b8]'
            : dm
              ? 'text-[#cbd5e1] hover:bg-white/10 border border-transparent'
              : 'text-[#475569] hover:bg-[#eef0ef] hover:text-[#191e25] border border-transparent'
        }
      `}
    >
      {children}
    </button>
  );
}

function Separator({ darkMode = false }: { darkMode?: boolean }) {
  return <div className={`w-[1px] h-[18px] mx-1.5 shrink-0 ${darkMode ? 'bg-white/10' : 'bg-[#e1e3e2]'}`} />;
}

export function MainToolbar({ activeTool, onToolChange, zoom, onZoomChange, onUndo, onRedo, onRotate, onResetView, darkMode, boardName, activeView, onSimulate, isSimulating, onVerify, onUpload, onDebug, onNewProject, onOpenProject, onSaveProject }: MainToolbarProps) {
  const dm = !!darkMode;
  const zoomIn = () => onZoomChange(Math.min(zoom + 10, 300));
  const zoomOut = () => onZoomChange(Math.max(zoom - 10, 25));

  return (
    <div
      className={`flex items-center h-[44px] border-b px-3 gap-1 shrink-0 overflow-x-auto ${dm
        ? 'bg-[#1f232a] border-white/10'
        : 'bg-white border-[#e1e3e2]'
        }`}
      style={{ fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* File Group — always visible */}
      <ToolButton title="New Project (Ctrl+N)" onClick={() => onNewProject?.()} darkMode={dm}>
        <FilePlus size={15} />
        <span className="hidden sm:inline">New</span>
      </ToolButton>
      <ToolButton title="Open Project (Ctrl+O)" onClick={() => onOpenProject?.()} darkMode={dm}>
        <FolderOpen size={15} />
        <span className="hidden sm:inline">Open</span>
      </ToolButton>
      <ToolButton title="Save (Ctrl+S)" onClick={() => onSaveProject?.()} darkMode={dm}>
        <Save size={15} />
        <span className="hidden sm:inline">Save</span>
      </ToolButton>

      <Separator darkMode={dm} />

      {/* IDE-only Build Group */}
      {activeView === 'code-editor' && (
        <>
          <ToolButton
            title="Verify / Compile (Ctrl+R)"
            onClick={() => onVerify?.()}
            tool=""
            activeTool=""
            darkMode={dm}
          >
            <CheckCircle size={15} className="text-[#009FAD]" />
            <span className="text-[12px] font-medium" style={{ color: dm ? '#00b8c4' : '#007a80' }}>Verify</span>
          </ToolButton>

          <ToolButton title="Upload to Board (Ctrl+U)" onClick={() => onUpload?.()} darkMode={dm}>
            <Upload size={15} style={{ color: dm ? '#6cb4ee' : '#1565c0' }} />
            <span className="text-[12px] font-medium" style={{ color: dm ? '#6cb4ee' : '#1565c0' }}>Upload</span>
          </ToolButton>

          <ToolButton title="Debug Mode" onClick={() => onDebug?.()} darkMode={dm}>
            <Bug size={15} style={{ color: dm ? '#e0a060' : '#b85c00' }} />
            <span className="text-[12px] font-medium" style={{ color: dm ? '#e0a060' : '#b85c00' }}>Debug</span>
          </ToolButton>

          <ToolButton title={isSimulating ? "Stop Simulation (F6)" : "Run Simulation (F5)"} onClick={() => onSimulate?.()} darkMode={dm}>
            <Play size={14} style={{ color: isSimulating ? (dm ? '#ff8a80' : '#d32f2f') : (dm ? '#73C991' : '#2e7d32') }} />
            <span className="text-[12px] font-medium" style={{ color: isSimulating ? (dm ? '#ff8a80' : '#d32f2f') : (dm ? '#73C991' : '#2e7d32') }}>
              {isSimulating ? 'Stop' : 'Simulate'}
            </span>
          </ToolButton>

          <Separator darkMode={dm} />
        </>
      )}

      {/* Canvas-only Drawing Tools */}
      {activeView === 'simulation' && (
        <>
          <ToolButton title="Run Simulation (F5)" onClick={() => onSimulate && onSimulate()} darkMode={dm}>
            <Play size={14} style={{ color: dm ? '#73C991' : '#2e7d32' }} />
            <span className="text-[12px] font-medium" style={{ color: dm ? '#73C991' : '#2e7d32' }}>{isSimulating ? 'Stop' : 'Simulate'}</span>
          </ToolButton>

          <Separator darkMode={dm} />

          <ToolButton
            tool="select"
            activeTool={activeTool}
            title="Select / Move (Esc)"
            onClick={() => onToolChange('select')}
            darkMode={dm}
          >
            <MousePointer2 size={14} />
            <span className="hidden md:inline">Select</span>
          </ToolButton>

          <ToolButton
            tool="wire"
            activeTool={activeTool}
            title="Draw Wire (W)"
            onClick={() => onToolChange('wire')}
            darkMode={dm}
          >
            <Pencil size={14} />
            <span className="hidden md:inline">Wire</span>
          </ToolButton>

          <ToolButton
            tool="pan"
            activeTool={activeTool}
            title="Pan Canvas (Space)"
            onClick={() => onToolChange('pan')}
            darkMode={dm}
          >
            <Hand size={14} />
            <span className="hidden md:inline">Pan</span>
          </ToolButton>

          <ToolButton
            tool="delete"
            activeTool={activeTool}
            title="Delete Component (Del)"
            onClick={() => onToolChange('delete')}
            darkMode={dm}
          >
            <Trash2 size={14} />
            <span className="hidden md:inline">Delete</span>
          </ToolButton>

          <ToolButton title="Rotate 90° (R)" onClick={() => onRotate?.()} darkMode={dm}>
            <RotateCw size={14} />
            <span className="hidden md:inline">Rotate</span>
          </ToolButton>

          <ToolButton title="Reset View" onClick={onResetView} darkMode={dm}>
            <Maximize2 size={14} />
            <span className="hidden md:inline">Reset</span>
          </ToolButton>

          <Separator darkMode={dm} />

          {/* Zoom Controls */}
          <ToolButton title="Zoom Out (Ctrl+-)" onClick={zoomOut} darkMode={dm}>
            <ZoomOut size={14} />
          </ToolButton>

          <div className={`flex items-center h-[26px] border rounded-[2px] px-2 min-w-[54px] justify-center text-[12px] select-none ${dm
            ? 'border-[#555] bg-[#3c3c3c] text-[#ccc]'
            : 'border-[#b0b0b0] bg-white text-[#2a2a2a]'
            }`}>
            {zoom}%
          </div>

          <ToolButton title="Zoom In (Ctrl++)" onClick={zoomIn} darkMode={dm}>
            <ZoomIn size={14} />
          </ToolButton>

          <Separator darkMode={dm} />

          {/* History & Quick File Actions */}
          <div className="flex items-center gap-0.5">
            <ToolButton title="Undo (Ctrl+Z)" onClick={onUndo} darkMode={dm}>
              <Undo2 size={14} />
            </ToolButton>
            <ToolButton title="Redo (Ctrl+Y)" onClick={onRedo} darkMode={dm}>
              <Redo2 size={14} />
            </ToolButton>
          </div>

          <Separator darkMode={dm} />

          <div className="flex items-center gap-0.5">
            <ToolButton title="Save Project (Ctrl+S)" onClick={() => onSaveProject?.()} darkMode={dm}>
              <Save size={14} className="text-blue-500/80" />
            </ToolButton>
            <ToolButton title="Load Project (Ctrl+O)" onClick={() => onOpenProject?.()} darkMode={dm}>
              <FolderOpen size={14} className="text-emerald-500/80" />
            </ToolButton>
          </div>
        </>
      )}

      {/* Course entry + Board display — pushed to right */}
      <div className="ml-auto flex items-center gap-2 shrink-0">
        <a
          href="/learn.html"
          title="Open SimuIDE Learn (30 Interactive Hardware & Firmware Labs)"
          className={`flex items-center gap-1.5 px-3 h-[28px] rounded-md border text-[12px] font-semibold transition-colors ${dm
            ? 'border-[#c84b14]/50 bg-[#c84b14]/20 text-[#fb923c] hover:bg-[#c84b14]/30'
            : 'border-[#f3c4ae] bg-[#fff1ea] text-[#c84b14] hover:bg-[#ffe5d6]'
            }`}
        >
          Interactive Labs (30)
        </a>
        <span className={`text-[11px] hidden lg:inline ${dm ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>Board:</span>
        <div className={`flex items-center h-[28px] border rounded-md px-2.5 text-[12px] font-mono select-none ${dm
          ? 'border-white/10 bg-[#252a32] text-[#e2e8f0]'
          : 'border-[#e1e3e2] bg-[#fcfcfa] text-[#191e25]'
          }`}>
          <span className={boardName ? '' : `${dm ? 'text-[#64748b]' : 'text-[#94a3b8]'} italic`}>
            {boardName || 'No Board'}
          </span>
        </div>
      </div>
    </div>
  );
}