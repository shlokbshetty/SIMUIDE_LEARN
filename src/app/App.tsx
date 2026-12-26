import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Grid3X3, Moon, Settings, Sun } from 'lucide-react';
import { MenuBar } from './components/MenuBar';
import { MainToolbar } from './components/MainToolbar';
import { ComponentPanel } from './components/ComponentPanel';
import { CircuitCanvas } from './components/CircuitCanvas';
import { AIPanel } from './components/AIPanel';
import { StatusBar } from './components/StatusBar';
import { Editor } from './components/arduino-ide/Editor';
import { BottomPanel } from './components/arduino-ide/BottomPanel';
import { Sidebar } from './components/arduino-ide/Sidebar';
import type { FileNode, OpenTab } from './components/arduino-ide/arduinoData';
import ArduinoToolbar from '../components/arduino/ArduinoToolbar';
import LoadDialog from '../components/layout/LoadDialog';
import { useArduinoStore } from '../store/arduinoStore';
import { useSimulationStore } from '../store/simulationStore';
import { useProjectStore } from '../project/projectStore';
import { restoreAutosave, useAutosave, useProjectFiles } from './actions/useProjectFiles';
import { useBuildActions } from './actions/useBuildActions';
import { useMenuActions, type ActiveView } from './actions/useMenuActions';

type BottomTab = 'problems' | 'output' | 'serial';

// Pick up where the last session left off.
const restored = restoreAutosave();
if (restored) useProjectStore.getState().loadProject(restored.project);

const extensionOf = (name: string) => name.split('.').pop()?.toLowerCase() ?? '';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('simulation');
  const [activeTool, setActiveTool] = useState('select');
  const [placeType, setPlaceType] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [statusMessage, setStatusMessage] = useState(restored?.warnings.join(' · ') || 'Ready');
  const [coordinates, setCoordinates] = useState({ x: 0, y: 0 });
  const [aiPanelCollapsed, setAiPanelCollapsed] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('simuide-theme') === 'dark');
  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('simuide-theme', next ? 'dark' : 'light');
      return next;
    });
  }, []);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [bottomVisible, setBottomVisible] = useState(true);
  const [bottomTab, setBottomTab] = useState<BottomTab>('output');
  const [simError, setSimError] = useState<string | null>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const projectName = useProjectStore((s) => s.name);
  const files = useProjectStore((s) => s.files);
  const mainFileId = useProjectStore((s) => s.mainFileId);
  const partCount = useProjectStore((s) => s.parts.length);
  const outputLog = useArduinoStore((s) => s.outputLog);
  const busy = useArduinoStore((s) => s.compileStatus === 'running' || s.uploadStatus === 'running');
  const isSimulating = useSimulationStore((s) => s.isRunning);
  const serialOutput = useSimulationStore((s) => s.serialOutput);
  const circuitProblems = useSimulationStore((s) => s.problems);

  useAutosave();

  // ── Editor tabs: ids only; the text lives in the project store ───────────
  const [openFileIds, setOpenFileIds] = useState<string[]>(() => [mainFileId]);
  const [activeFileId, setActiveFileId] = useState<string | null>(mainFileId);

  useEffect(() => {
    // Keep tabs in step with the files (e.g. after opening another project).
    const ids = new Set(files.map((f) => f.id));
    setOpenFileIds((open) => {
      const kept = open.filter((id) => ids.has(id));
      return kept.length > 0 ? kept : [mainFileId];
    });
    setActiveFileId((id) => (id && ids.has(id) ? id : mainFileId));
  }, [files, mainFileId]);

  const tabs: OpenTab[] = useMemo(() => openFileIds.flatMap((id) => {
    const f = files.find((x) => x.id === id);
    return f ? [{ id: f.id, name: f.name, content: f.content, isDirty: false, extension: extensionOf(f.name) }] : [];
  }), [openFileIds, files]);

  const fileTree: FileNode[] = useMemo(() => [{
    id: 'workspace', name: 'WORKSPACE', type: 'folder',
    children: [{
      id: 'project', name: projectName, type: 'folder',
      children: files.map((f) => ({ id: f.id, name: f.name, type: 'file' as const, extension: extensionOf(f.name) })),
    }],
  }], [files, projectName]);

  const openFile = useCallback((id: string) => {
    setOpenFileIds((open) => (open.includes(id) ? open : [...open, id]));
    setActiveFileId(id);
  }, []);

  const closeTab = useCallback((id: string) => {
    setOpenFileIds((open) => {
      const idx = open.indexOf(id);
      const next = open.filter((x) => x !== id);
      setActiveFileId((cur) => (cur === id ? next[Math.min(idx, next.length - 1)] ?? null : cur));
      return next;
    });
  }, []);

  const createFile = useCallback((name: string) => {
    if (useProjectStore.getState().files.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      setStatusMessage(`A file named ${name} already exists`);
      return;
    }
    openFile(useProjectStore.getState().addFile(name).id);
  }, [openFile]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const report = setStatusMessage;
  const showOutput = useCallback(() => { setBottomVisible(true); setBottomTab('output'); }, []);
  const showProblems = useCallback(() => { setBottomVisible(true); setBottomTab('problems'); }, []);
  const showError = useCallback((msg: string) => { setSimError(msg); setStatusMessage(`⚠ ${msg}`); }, []);
  const projectFiles = useProjectFiles(report);
  const build = useBuildActions({ report, showOutput, showProblems, showError });

  useEffect(() => {
    if (!simError) return;
    const t = setTimeout(() => setSimError(null), 6000);
    return () => clearTimeout(t);
  }, [simError]);

  const cancelPlacing = useCallback(() => setPlaceType(null), []);
  const menuDeps = useMemo(() => ({
    report,
    activeView,
    setActiveView,
    setActiveTool,
    cancelPlacing,
    setZoom,
    toggleGrid: () => setShowGrid((g) => !g),
    toggleDarkMode: () => setDarkMode((d) => !d),
    openSettings: () => setSettingsOpen(true),
    openCloudDialog: () => setLoadDialogOpen(true),
    showSerial: () => { setBottomVisible(true); setBottomTab('serial'); },
    files: projectFiles,
    build,
  }), [report, activeView, cancelPlacing, projectFiles, build]);
  const { handleMenuAction, undo, redo, rotateSelection } = useMenuActions(menuDeps);

  const selectLibPart = useCallback((type: string) => {
    setPlaceType(type);
    setActiveTool('place');
    setStatusMessage('Click on the canvas to place the part · Esc to cancel');
  }, []);

  const handlePlaced = useCallback(() => {
    setPlaceType(null);
    setActiveTool('select');
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;
    const close = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) setSettingsOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [settingsOpen]);

  const dm = darkMode;
  const menuItemClass = `flex items-center gap-2.5 w-full px-3 py-2 text-[12px] transition-colors ${dm ? 'text-[#ccc] hover:bg-[#3c3c3c]' : 'text-[#333] hover:bg-[#e8ecf0]'}`;

  const bottomPanel = (
    <BottomPanel
      isVisible={bottomVisible}
      onClose={() => setBottomVisible(false)}
      compileLogs={outputLog}
      isCompiling={busy}
      activeTab={bottomTab}
      onTabChange={setBottomTab}
      serialOutput={serialOutput}
      darkMode={darkMode}
      circuitProblems={circuitProblems}
    />
  );

  return (
    <div
      className={`flex flex-col h-screen overflow-hidden ${dm ? 'dark bg-[#181b20] text-[#e6e8eb]' : 'bg-[#fcfcfa] text-[#191e25]'}`}
      style={{ fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      <div className={`flex items-center h-[42px] ${dm ? 'bg-[#1f232a] border-b border-white/10' : 'bg-white border-b border-[#e1e3e2]'} px-4 shrink-0 select-none gap-2.5`}>
        <a href="/learn.html" className="flex items-center gap-2 no-underline" title="Back to SimuIDE Learn">
          <img src="/curriculum/preview/assets/mark.svg" alt="" width="20" height="20" />
          <span className={`text-[14px] font-bold tracking-tight ${dm ? 'text-white' : 'text-[#191e25]'}`} style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>
            SimuIDE <span className="text-[#c84b14]">Sandbox</span>
          </span>
        </a>
        <div className="ml-auto flex items-center gap-2 relative" ref={settingsRef}>
          <a
            href="/learn.html"
            className={`text-[12px] font-medium px-2.5 py-1 rounded-md border transition-colors ${dm ? 'border-white/15 text-[#cbd5e1] hover:bg-white/10' : 'border-[#e1e3e2] bg-[#fcfcfa] text-[#475569] hover:border-[#cfd4d2] hover:text-[#191e25]'}`}
          >
            Back to Learn
          </a>
          <button
            onClick={toggleDarkMode}
            className={`flex items-center justify-center w-7 h-7 rounded-md border transition-colors ${dm ? 'border-white/10 bg-[#252a32] hover:bg-white/10 text-[#f59e0b]' : 'border-[#e1e3e2] bg-[#fcfcfa] hover:bg-[#f1f3f2] text-[#475569]'}`}
            title={dm ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle light or dark mode"
          >
            {dm ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button onClick={() => setSettingsOpen((s) => !s)} className={`flex items-center justify-center w-7 h-7 rounded-md border transition-colors ${dm ? 'border-white/10 hover:bg-white/10 text-[#9aa8c0]' : 'border-[#e1e3e2] bg-[#fcfcfa] hover:bg-[#f1f3f2] text-[#475569]'}`} title="Settings">
            <Settings size={14} />
          </button>
          {settingsOpen && (
            <div className={`absolute right-0 top-full mt-1 w-[200px] rounded-lg shadow-xl z-[100] py-1 ${dm ? 'bg-[#2d2d30] border border-[#3c3c3c]' : 'bg-white border border-[#c0c0c0]'}`}>
              <button onClick={() => setShowGrid((g) => !g)} className={menuItemClass}>
                <Grid3X3 size={14} className={showGrid ? 'text-[#c84b14]' : dm ? 'text-[#666]' : 'text-[#888]'} />
                <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
              </button>
              <button onClick={toggleDarkMode} className={menuItemClass}>
                {dm ? <Sun size={14} className="text-[#f59e0b]" /> : <Moon size={14} className="text-[#555]" />}
                <span>{dm ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <MenuBar projectName={projectName} darkMode={darkMode} activeView={activeView} onViewChange={setActiveView} onMenuAction={handleMenuAction} />

      <MainToolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        zoom={zoom}
        onZoomChange={setZoom}
        onUndo={undo}
        onRedo={redo}
        onRotate={rotateSelection}
        onResetView={() => window.dispatchEvent(new CustomEvent('simuide-reset-view'))}
        onSimulate={build.simulate}
        isSimulating={isSimulating}
        onVerify={build.verify}
        onUpload={build.upload}
        onNewProject={() => handleMenuAction('New Project')}
        onOpenProject={projectFiles.open}
        onSaveProject={() => projectFiles.save()}
        darkMode={darkMode}
        activeView={activeView}
        boardName={useProjectStore.getState().parts.some((p) => p.type === 'arduino-uno') ? 'Arduino Uno' : ''}
      />

      <div className="flex flex-1 overflow-hidden">
        {activeView === 'code-editor' ? (
          <Sidebar
            onOpenFile={(node) => node.type === 'file' && openFile(node.id)}
            fileTree={fileTree}
            onCreateFile={createFile}
            darkMode={darkMode}
          />
        ) : (
          <ComponentPanel selectedComponent={placeType} onSelectComponent={selectLibPart} darkMode={darkMode} />
        )}

        <div className="flex flex-col flex-1 overflow-hidden">
          {activeView === 'simulation' ? (
            <div className="flex-1 relative overflow-hidden w-full flex" style={{ minHeight: 0 }}>
              <CircuitCanvas
                activeTool={activeTool}
                zoom={zoom}
                placeType={placeType}
                showGrid={showGrid}
                darkMode={darkMode}
                onZoomChange={setZoom}
                onStatusChange={setStatusMessage}
                onCoordinatesChange={setCoordinates}
                onPlaced={handlePlaced}
                onClearCanvas={() => handleMenuAction('Clear Canvas')}
              />
              {simError && (
                <div
                  className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg border"
                  style={{
                    background: dm ? 'linear-gradient(135deg, #3c1518, #2d1215)' : '#fef2f2',
                    borderColor: dm ? '#7f1d1d' : '#fca5a5',
                    color: dm ? '#fca5a5' : '#991b1b',
                    maxWidth: '90%',
                  }}
                >
                  <span style={{ fontSize: 16 }}>⚠</span>
                  <span className="text-[12px] font-medium">{simError}</span>
                  <button onClick={() => setSimError(null)} className="ml-2 opacity-60 hover:opacity-100 transition-opacity text-[14px]" title="Dismiss">×</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <ArduinoToolbar />
              <div className="flex-1 overflow-hidden">
                <Editor
                  tabs={tabs}
                  activeTabId={activeFileId}
                  onTabSelect={setActiveFileId}
                  onTabClose={closeTab}
                  onContentChange={(id, content) => useProjectStore.getState().setFileContent(id, content)}
                  darkMode={darkMode}
                />
              </div>
            </>
          )}
          {bottomPanel}
        </div>

        <AIPanel onBuild={build.verify} collapsed={aiPanelCollapsed} onToggleCollapse={() => setAiPanelCollapsed((c) => !c)} darkMode={darkMode} />
      </div>

      <LoadDialog
        open={loadDialogOpen}
        onClose={() => setLoadDialogOpen(false)}
        onLoad={(id) => projectFiles.openFromCloud(id)}
      />

      <StatusBar statusMessage={statusMessage} zoom={zoom} coordinates={coordinates} componentCount={partCount} darkMode={darkMode} />
    </div>
  );
}
