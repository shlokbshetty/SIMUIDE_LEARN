import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Grid3X3, Moon, Settings, Sun } from 'lucide-react';
import { MenuBar } from './components/MenuBar';
import { MainToolbar } from './components/MainToolbar';
import { ComponentPanel } from './components/ComponentPanel';
import { CircuitCanvas } from './components/CircuitCanvas';
import { AIPanel } from './components/AIPanel';
import { AboutDialog, ExamplesDialog } from './components/HelpDialogs';
import { StatusBar } from './components/StatusBar';
import { Editor } from './components/arduino-ide/Editor';
import { BottomPanel } from './components/arduino-ide/BottomPanel';
import { Sidebar } from './components/arduino-ide/Sidebar';
import type { FileNode, OpenTab } from './components/arduino-ide/arduinoData';
import { checkNewFile, checkRename, isIno, newFileContent } from '../project/fileNames';
import type { ExampleSketch } from '../project/examples';
import ArduinoToolbar from '../components/arduino/ArduinoToolbar';
import LoadDialog from '../components/layout/LoadDialog';
import { useArduinoStore } from '../store/arduinoStore';
import { useSimulationStore } from '../store/simulationStore';
import { useProjectStore } from '../project/projectStore';
import { restoreAutosave, restoreCloudLink, useAutosave, useProjectFiles } from './actions/useProjectFiles';
import { useBuildActions } from './actions/useBuildActions';
import { useMenuActions, type ActiveView } from './actions/useMenuActions';

type BottomTab = 'problems' | 'output' | 'serial';

// Pick up where the last session left off.
const restored = restoreAutosave();
if (restored) {
  useProjectStore.getState().loadProject(restored.project);
  useProjectStore.getState().setCloud(restoreCloudLink());
}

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
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [partsPanelOpen, setPartsPanelOpen] = useState(true);
  const [helpDialog, setHelpDialog] = useState<'examples' | 'about' | null>(null);
  const partSearchRef = useRef<HTMLInputElement>(null);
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
  /** Returns why the file can't have that name, or null once it has it. */
  const renameFile = useCallback((id: string, typed: string): string | null => {
    const project = useProjectStore.getState();
    const file = project.files.find((f) => f.id === id);
    if (!file) return null;
    const checked = checkRename(typed, file, project.files);
    if ('error' in checked) return checked.error;
    if (checked.name === file.name) return null;
    project.renameFile(id, checked.name);
    const used = project.files.some((f) => f.content.includes(`"${file.name}"`));
    setStatusMessage(`Renamed ${file.name} to ${checked.name}${used ? '. Update the #include lines that use the old name' : ''}`);
    return null;
  }, []);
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
    toggleSnap: () => setSnapToGrid((s) => !s),
    toggleComponentPanel: () => {
      // The panel belongs to the circuit view, so from the editor this always shows it.
      if (activeView === 'simulation') setPartsPanelOpen((o) => !o);
      else { setActiveView('simulation'); setPartsPanelOpen(true); }
    },
    findComponent: () => {
      setActiveView('simulation');
      setPartsPanelOpen(true);
      setTimeout(() => partSearchRef.current?.select(), 0);
    },
    showExamples: () => setHelpDialog('examples'),
    showAbout: () => setHelpDialog('about'),
    toggleDarkMode,
    openSettings: () => setSettingsOpen(true),
    openCloudDialog: () => setLoadDialogOpen(true),
    showSerial: () => { setBottomVisible(true); setBottomTab('serial'); },
    files: projectFiles,
    build,
  }), [report, activeView, cancelPlacing, setBottomVisible, projectFiles, build, toggleDarkMode]);
  const { handleMenuAction, undo, redo, rotateSelection } = useMenuActions(menuDeps);

  const loadExample = useCallback((example: ExampleSketch) => {
    const project = useProjectStore.getState();
    const main = project.files.find((f) => f.id === project.mainFileId);
    if (!main || !window.confirm(`Replace the code in ${main.name} with the ${example.name} example?`)) return;
    project.setFileContent(main.id, example.content);
    openFile(main.id);
    setActiveView('code-editor');
    setHelpDialog(null);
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
            <div className={`absolute right-0 top-full mt-1 w-[200px] rounded-xl shadow-xl z-[100] py-1.5 ${dm ? 'bg-[#1f232a] border border-white/15' : 'bg-white border border-[#e1e3e2]'}`}>
              <button onClick={() => setShowGrid((g) => !g)} className={menuItemClass}>
                <Grid3X3 size={14} className={showGrid ? 'text-[#c84b14]' : dm ? 'text-[#64748b]' : 'text-[#94a3b8]'} />
                <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
              </button>
              <button onClick={toggleDarkMode} className={menuItemClass}>
                {dm ? <Sun size={14} className="text-[#f59e0b]" /> : <Moon size={14} className="text-[#475569]" />}
                <span>{dm ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <MenuBar projectName={projectName} darkMode={darkMode} activeView={activeView} onViewChange={setActiveView} checkedItems={{ 'Show Grid': showGrid, 'Snap to Grid': snapToGrid, 'Component Panel': partsPanelOpen }} onMenuAction={handleMenuAction} />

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
        boardName={hasUno ? 'Arduino Uno' : ''}
      />

      <div className="flex flex-1 overflow-hidden">
        {activeView === 'code-editor' ? (
          <Sidebar
            onOpenFile={(node) => node.type === 'file' && openFile(node.id)}
            fileTree={fileTree}
            onCreateFile={createFile}
            onDeleteFile={deleteFile}
            canDeleteFile={canDeleteFile}
            onRenameFile={renameFile}
            darkMode={darkMode}
          />
        ) : partsPanelOpen && (
          <ComponentPanel selectedComponent={placeType} onSelectComponent={selectLibPart} searchRef={partSearchRef} darkMode={darkMode} />
        )}

        <div className="flex flex-col flex-1 overflow-hidden">
          {activeView === 'simulation' ? (
            <div className="flex-1 relative overflow-hidden w-full flex" style={{ minHeight: 0 }}>
              <CircuitCanvas
                activeTool={activeTool}
                zoom={zoom}
                placeType={placeType}
                showGrid={showGrid}
                snapToGrid={snapToGrid}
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
              <ArduinoToolbar darkMode={darkMode} />
              <div className="flex-1 overflow-hidden">
                <Editor
                  tabs={tabs}
                  activeTabId={activeFileId}
                  onTabSelect={setActiveFileId}
                  onTabClose={closeTab}
                  onContentChange={(id, content) => useProjectStore.getState().setFileContent(id, content)}
                  welcome={{ files, onNewProject: () => handleMenuAction('New Project'), onOpenProject: projectFiles.open, onOpenFile: openFile, onLoadExample: loadExample }}
                  darkMode={darkMode}
                />
              </div>
            </>
          )}
          {bottomPanel}
        </div>

        <AIPanel onBuild={build.verify} collapsed={aiPanelCollapsed} onToggleCollapse={() => setAiPanelCollapsed((c) => !c)} darkMode={darkMode} />
      </div>

      {helpDialog === 'examples' && <ExamplesDialog onPick={loadExample} onClose={() => setHelpDialog(null)} darkMode={darkMode} />}
      {helpDialog === 'about' && <AboutDialog onClose={() => setHelpDialog(null)} darkMode={darkMode} />}

      <LoadDialog
        open={loadDialogOpen}
        onClose={() => setLoadDialogOpen(false)}
        onLoad={(id) => projectFiles.openFromCloud(id)}
        darkMode={darkMode}
      />

      <StatusBar statusMessage={statusMessage} zoom={zoom} coordinates={coordinates} componentCount={partCount} darkMode={darkMode} />
    </div>
  );
}
