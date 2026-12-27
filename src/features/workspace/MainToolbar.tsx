import {
  Save, MousePointer2, Cable, Hand, Plus, Minus, Undo2, Redo2,
  Trash2, Play, Square, Maximize2, RotateCw, PanelLeft, Cpu, Activity,
} from 'lucide-react';

interface MainToolbarProps {
  activeTool: string;
  onToolChange: (tool: string) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onRotate: () => void;
  onResetView: () => void;
  onSimulate: () => void;
  isSimulating: boolean;
  onSaveProject: () => void;
  boardName: string;
  activeView: 'simulation' | 'code-editor';
  codeTools: React.ReactNode;
  panelOpen: boolean;
  onTogglePanel: () => void;
}

const tools = [
  { id: 'select', label: 'Select', help: 'Select / Move (Esc)', Icon: MousePointer2 },
  { id: 'wire', label: 'Wire', help: 'Draw Wire (W)', Icon: Cable },
  { id: 'probe', label: 'Probe', help: 'Multimeter Probe (P)', Icon: Activity },
  { id: 'pan', label: 'Pan', help: 'Pan Canvas (Space)', Icon: Hand },
  { id: 'delete', label: '', help: 'Delete Component (Del)', Icon: Trash2 },
];

export function MainToolbar(p: MainToolbarProps) {
  const circuit = p.activeView === 'simulation';
  const panel = circuit ? 'Components' : 'Files';
  return (
    <div className="studio-toolbar">
      <button className="studio-tool panel-toggle" onClick={p.onTogglePanel} aria-expanded={p.panelOpen} title={panel}>
        <PanelLeft /><span>{panel}</span>
      </button>
      <div className="tool-scroll">
        {circuit && <>
          <div className="tool-section">
            {tools.map(({ id, help, label, Icon }) => (
              <button key={id} className="studio-tool" title={help} aria-pressed={p.activeTool === id} onClick={() => p.onToolChange(id)}>
                <Icon />{label && <span>{label}</span>}
              </button>
            ))}
            <button className="studio-tool" onClick={p.onRotate} title="Rotate 90° (R)"><RotateCw /></button>
          </div>
          <div className="tool-section">
            <button className="studio-tool" title="Undo (Ctrl+Z)" onClick={p.onUndo}><Undo2 /></button>
            <button className="studio-tool" title="Redo (Ctrl+Y)" onClick={p.onRedo}><Redo2 /></button>
          </div>
          <div className="tool-section">
            <button className="studio-tool" title="Zoom Out (Ctrl+-)" onClick={() => p.onZoomChange(Math.max(p.zoom - 10, 25))}><Minus /></button>
            <button className="studio-tool zoom-value" title="Actual size" onClick={() => p.onZoomChange(100)}>{p.zoom}%</button>
            <button className="studio-tool" title="Zoom In (Ctrl++)" onClick={() => p.onZoomChange(Math.min(p.zoom + 10, 300))}><Plus /></button>
            <button className="studio-tool" title="Fit to Window (Ctrl+Shift+H)" onClick={p.onResetView}><Maximize2 /></button>
          </div>
        </>}
        <button className="studio-tool" title="Save Project (Ctrl+S)" onClick={p.onSaveProject}><Save /><span>Save</span></button>
        {!circuit && p.codeTools}
      </div>
      <span className="studio-board"><Cpu size={15} />{p.boardName || 'No board'}</span>
      <button className="studio-tool studio-run" onClick={p.onSimulate} title={p.isSimulating ? 'Stop Simulation (F6)' : 'Run Simulation (F5)'}>
        {p.isSimulating ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
        {p.isSimulating ? 'Stop' : 'Simulate'}
      </button>
    </div>
  );
}
