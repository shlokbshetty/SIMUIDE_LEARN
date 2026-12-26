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
import { checkNewFile, isIno, newFileContent } from '../project/fileNames';
import type { ExampleSketch } from '../project/examples';
import ArduinoToolbar from '../components/arduino/ArduinoToolbar';
import LoadDialog from '../components/layout/LoadDialog';
import { useArduinoStore } from '../store/arduinoStore';
import { useSimulationStore } from '../store/simulationStore';
import { useProjectStore } from '../project/projectStore';
import { restoreAutosave, useAutosave, useProjectFiles } from './actions/useProjectFiles';
import { useBuildActions } from './actions/useBuildActions';
import { useMenuActions, type ActiveView } from './actions/useMenuActions';

type BottomTab = 'problems' | 'output' | 'terminal' | 'serial';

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
  const [darkMode, setDarkMode] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [bottomTab, setBottomTab] = useState<BottomTab>('output');
  const [simError, setSimError] = useState<string | null>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const projectName = useProjectStore((s) => s.name);
  const files = useProjectStore((s) => s.files);
  const mainFileId = useProjectStore((s) => s.mainFileId);
  const partCount = useProjectStore((s) => s.parts.length);
  const hasUno = useProjectStore((s) => s.parts.some((p) => p.type === 'arduino-uno'));
  const bottomVisible = useArduinoStore((s) => s.consoleOpen);
  const setBottomVisible = useArduinoStore((s) => s.setConsoleOpen);
  const outputLog = useArduinoStore((s) => s.outputLog);
  const busy = useArduinoStore((s) => s.compileStatus === 'running' || s.uploadStatus === 'running');
  const isSimulating = useSimulationStore((s) => s.isRunning);
  const circuitProblems = useSimulationStore((s) => s.problems);

  useAutosave();

  // ── Editor tabs: ids only; the text lives in the project store ───────────
  const [openFileIds, setOpenFileIds] = useState<string[]>(() => [mainFileId]);
  const [activeFileId, setActiveFileId] = useState<string | null>(mainFileId);

  useEffect(() => {
    // Keep tabs in step with the files (e.g. after opening another project).
    const ids = new Set(files.map((f) => f.id));
    // This runs on every keystroke, so only set what really changed.
    const kept = openFileIds.filter((id) => ids.has(id));
    if (kept.length === 0) setOpenFileIds([mainFileId]);
    else if (kept.length < openFileIds.length) setOpenFileIds(kept);
    if (!activeFileId || !ids.has(activeFileId)) setActiveFileId(mainFileId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- closing every tab must not reopen one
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

  /** Returns why the file can't be created, or null once it has been. */
  const createFile = useCallback((typed: string): string | null => {
    const project = useProjectStore.getState();
    const checked = checkNewFile(typed, project.files);
    if ('error' in checked) return checked.error;
    openFile(project.addFile(checked.name, newFileContent(checked.name)).id);
    return null;
  }, [openFile]);

  const deleteFile = useCallback((id: string) => {
    const file = useProjectStore.getState().files.find((f) => f.id === id);
    if (!file || !window.confirm(`Delete ${file.name}? This can't be undone.`)) return;
    closeTab(id);
    useProjectStore.getState().deleteFile(id);
    setStatusMessage(`Deleted ${file.name}`);
  }, [closeTab]);
  // The sketch can't build without its .ino, so the last one stays.
  const canDeleteFile = useCallback((id: string) => {
    const file = files.find((f) => f.id === id);
    return !!file && files.length > 1 && (!isIno(file.name) || files.filter((f) => isIno(f.name)).length > 1);
  }, [files]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const report = setStatusMessage;
  const showOutput = useCallback(() => { setBottomVisible(true); setBottomTab('output'); }, [setBottomVisible]);
  const showProblems = useCallback(() => { setBottomVisible(true); setBottomTab('problems'); }, [setBottomVisible]);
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
  }), [report, activeView, cancelPlacing, setBottomVisible, projectFiles, build]);
  const { handleMenuAction, handleKeyDown, undo, redo } = useMenuActions(menuDeps);

  // Both replace work that the circuit's undo can't bring back, so ask first.
  const newProjectFromEditor = useCallback(() => {
    if (window.confirm('Start a new project? This replaces the current circuit and sketch.')) handleMenuAction('New Project');
  }, [handleMenuAction]);
  const loadExample = useCallback((example: ExampleSketch) => {
    const project = useProjectStore.getState();
    const main = project.files.find((f) => f.id === project.mainFileId);
    if (!main || !window.confirm(`Replace the code in ${main.name} with the ${example.name} example?`)) return;
    project.setFileContent(main.id, example.content);
    openFile(main.id);
    setStatusMessage(`Loaded the ${example.name} example: ${example.description}`);
  }, [openFile]);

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
      darkMode={darkMode}
      circuitProblems={circuitProblems}
    />
  );

  return (
    <div
      className={`flex flex-col h-screen overflow-hidden ${dm ? 'dark bg-[#1e1e1e]' : 'bg-[#e8e8e8]'}`}
      style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif' }}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className={`flex items-center h-[36px] ${dm ? 'bg-[#1a1a1c] border-b border-white/5' : 'bg-[#212123] shadow-md'} px-4 shrink-0 select-none`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="butt">
          <path d="M18 6h-7a3 3 0 0 0-3 3v1M6 18h7a3 3 0 0 0 3-3v-1M9 12h6" />
        </svg>
        <span className="text-[13px] font-bold text-white tracking-tight">SimuIDE</span>
        <div className="ml-auto relative" ref={settingsRef}>
          <button onClick={() => setSettingsOpen((s) => !s)} className="flex items-center justify-center w-7 h-7 rounded hover:bg-white/10 transition-colors" title="Settings">
            <Settings size={14} className="text-[#9aa8c0]" />
          </button>
          {settingsOpen && (
            <div className={`absolute right-0 top-full mt-1 w-[200px] rounded-lg shadow-xl z-[100] py-1 ${dm ? 'bg-[#2d2d30] border border-[#3c3c3c]' : 'bg-white border border-[#c0c0c0]'}`}>
              <button onClick={() => setShowGrid((g) => !g)} className={menuItemClass}>
                <Grid3X3 size={14} className={showGrid ? 'text-[#0078d7]' : dm ? 'text-[#666]' : 'text-[#888]'} />
                <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
              </button>
              <button onClick={() => setDarkMode((d) => !d)} className={menuItemClass}>
                {dm ? <Sun size={14} className="text-[#f59e0b]" /> : <Moon size={14} className="text-[#555]" />}
                <span>{dm ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <MenuBar projectName={projectName} darkMode={darkMode} activeView={activeView} onViewChange={setActiveView} checkedItems={{ 'Show Grid': showGrid }} onMenuAction={handleMenuAction} />

      <MainToolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        zoom={zoom}
        onZoomChange={setZoom}
        onUndo={undo}
        onRedo={redo}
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
        boardName={hasUno ? 'Arduino Uno' : ''}
      />

      <div className="flex flex-1 overflow-hidden">
        {activeView === 'code-editor' ? (
          <Sidebar
            panel="explorer"
            openTabs={tabs}
            activeTabId={activeFileId}
            onOpenFile={(node) => node.type === 'file' && openFile(node.id)}
            fileTree={fileTree}
            onCreateFile={createFile}
            onDeleteFile={deleteFile}
            canDeleteFile={canDeleteFile}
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
                  welcome={{ files, onNewProject: newProjectFromEditor, onOpenProject: projectFiles.open, onOpenFile: openFile, onLoadExample: loadExample }}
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
