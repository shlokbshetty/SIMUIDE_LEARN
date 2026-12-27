import { flushSync } from 'react-dom';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Grid3X3, Moon, Settings, Sun, BookOpen, Code2, CircuitBoard, User, LogOut, Home } from 'lucide-react';
import './styles/studio.css';
import { MenuBar } from './features/workspace/MenuBar';
import { MainToolbar } from './features/workspace/MainToolbar';
import { ComponentPanel } from './features/canvas/ComponentPanel';
import { CircuitCanvas } from './features/canvas/CircuitCanvas';
import { CANVAS_ID, focusCircuit, requestPlace } from './features/canvas/keyboard';
import { AIPanel } from '../agent/sandbox/AIPanel';
import { AboutDialog, ExamplesDialog } from './features/workspace/HelpDialogs';
import { SharedProjectDialog, ShareLinkDialog } from './features/workspace/ShareDialogs';
import { holdSharedData, readSharedData, sharedData, takeSharedData } from './project/shareLink';
import type { LoadResult } from './project/serialize';
import { StatusBar } from './features/workspace/StatusBar';
import { BottomPanel } from './features/editor/BottomPanel';
declare global {
  interface Window {
    themeWave: (button: HTMLElement | null, update: () => void) => void;
  }
}

const Editor = lazy(() => import('./features/editor/Editor').then((m) => ({ default: m.Editor })));
import { Sidebar } from './features/editor/Sidebar';
import type { FileNode, OpenTab } from './features/editor/types';
import { checkNewFile, checkRename, isIno, newFileContent } from './project/fileNames';
import type { CircuitTemplate, ExampleSketch } from './project/examples';
import ArduinoToolbar from './features/editor/ArduinoToolbar';
import LoadDialog from './features/workspace/LoadDialog';
import { fetchCurrentUser, logoutAccount, type AuthUser } from './api/auth';
import { subscribeFirebaseAuth, saveUserPreferencesToFirestore, signOutFirebase, type AuthUserSummary } from './lib/firebase';
import { computeGuestStatus, formatRemaining, readGuestRecord, type GuestStatus } from './lib/guestSession';
import { useArduinoStore } from './store/arduinoStore';
import { useSimulationStore } from './store/simulationStore';
import { useProjectStore } from './project/projectStore';
import { restoreAutosave, restoreCloudLink, useAutosave, useProjectFiles } from './hooks/useProjectFiles';
import { useBuildActions } from './hooks/useBuildActions';
import { useMenuActions, type ActiveView } from './hooks/useMenuActions';

type BottomTab = 'problems' | 'output' | 'serial' | 'plotter' | 'logic';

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
  const [fixRequests, setFixRequests] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [partsPanelOpen, setPartsPanelOpen] = useState(() => window.innerWidth >= 820);
  const [filesOpen, setFilesOpen] = useState(() => window.innerWidth >= 820);
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 819px)');
    const onResize = () => {
      setPartsPanelOpen(!phone.matches);
      setFilesOpen(!phone.matches);
    };
    phone.addEventListener('change', onResize);
    return () => phone.removeEventListener('change', onResize);
  }, []);
  const [helpDialog, setHelpDialog] = useState<'examples' | 'about' | null>(null);
  const partSearchRef = useRef<HTMLInputElement>(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('simuide-theme') === 'dark');
  const toggleDarkMode = useCallback(() => {
    window.themeWave(document.getElementById('studioTheme'), () => {
      flushSync(() => setDarkMode(prev => !prev));
    });
  }, []);
  useEffect(() => {
    localStorage.setItem('simuide-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<AuthUserSummary | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [guestStatus, setGuestStatus] = useState<GuestStatus>(() => computeGuestStatus(readGuestRecord()));
  const [cloudSaveEnabled, setCloudSaveEnabled] = useState(false);
  useEffect(() => {
    let mounted = true;
    let unsubFb = () => {};
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (mounted && typeof d?.cloudSave === 'boolean') setCloudSaveEnabled(d.cloudSave); })
      .catch(() => {});
    Promise.all([
      fetchCurrentUser().then((u) => { if (mounted) setAuthUser(u); }),
      subscribeFirebaseAuth((u) => { if (mounted) setFirebaseUser(u); }).then((fn) => { unsubFb = fn; }),
    ]).finally(() => {
      if (mounted) setAuthResolved(true);
    });
    const timer = setInterval(() => {
      if (mounted) setGuestStatus(computeGuestStatus(readGuestRecord()));
    }, 15_000);
    return () => { mounted = false; unsubFb(); clearInterval(timer); };
  }, []);
  const signingOutRef = useRef(false);
  const isAuthed = Boolean(firebaseUser || authUser || guestStatus.active);
  useEffect(() => {
    if (!authResolved || isAuthed || signingOutRef.current) return;
    if (typeof window !== 'undefined') {
      // A shared project is large and private, so it doesn't go into an address the server sees.
      const shared = sharedData(window.location.hash);
      if (shared) holdSharedData(shared);
      const next = window.location.pathname + window.location.search + (shared ? '' : window.location.hash);
      window.location.replace(`/?signin=1&next=${encodeURIComponent(next)}`);
    }
  }, [authResolved, isAuthed]);
  useEffect(() => {
    if (firebaseUser) {
      void saveUserPreferencesToFirestore(firebaseUser.uid, { theme: darkMode ? 'dark' : 'light' });
    }
  }, [firebaseUser, darkMode]);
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
  const { makeShareLink } = projectFiles;
  const [shareLink, setShareLink] = useState<string | null>(null);
  const copyShareLink = useCallback(async () => setShareLink(await makeShareLink()), [makeShareLink]);

  /** A project from a link, waiting for the user to accept it. */
  const [offered, setOffered] = useState<LoadResult | null>(null);
  useEffect(() => {
    if (!isAuthed) return;
    const offer = () => {
      const data = takeSharedData();
      if (data === null) return;
      readSharedData(data).then(setOffered, (err) => showError(err instanceof Error ? err.message : String(err)));
    };
    offer();
    // A link pasted into this tab only changes the hash.
    window.addEventListener('hashchange', offer);
    return () => window.removeEventListener('hashchange', offer);
  }, [isAuthed, showError]);
  const acceptShared = () => {
    if (!offered) return;
    projectFiles.openShared(offered);
    setActiveView('simulation');
    setOffered(null);
  };

  const build = useBuildActions({ report, showOutput, showProblems, showError });

  useEffect(() => {
    const shareId = new URLSearchParams(window.location.search).get('share');
    if (shareId) void projectFiles.openSharedCircuit(shareId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on initial page load
  }, []);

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
    cloudSaveEnabled,
    showSerial: () => { setBottomVisible(true); setBottomTab('serial'); },
    files: { ...projectFiles, copyShareLink: () => void copyShareLink() },
    build,
  }), [report, activeView, cancelPlacing, setBottomVisible, projectFiles, copyShareLink, build, toggleDarkMode, cloudSaveEnabled]);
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

  const loadTemplate = useCallback((template: CircuitTemplate) => {
    if (!window.confirm(`Load the "${template.name}" circuit template? This replaces the current circuit and main sketch.`)) return;
    const project = useProjectStore.getState();
    project.replaceCircuit(template.parts, template.wires);
    const main = project.files.find((f) => f.id === project.mainFileId);
    if (main) project.setFileContent(main.id, template.code);
    project.setName(template.name);
    setActiveView('simulation');
    setHelpDialog(null);
    setStatusMessage(`Loaded template: ${template.name}`);
    window.dispatchEvent(new CustomEvent('simuide-reset-view'));
  }, []);

  const selectLibPart = useCallback((type: string, byKeyboard: boolean) => {
    if (byKeyboard) { requestPlace(type); return; }
    setPlaceType(type);
    setActiveTool('place');
    if (window.innerWidth < 820) setPartsPanelOpen(false);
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
      onTabChange={(tab) => { setBottomTab(tab); setBottomVisible(true); }}
      darkMode={darkMode}
      circuitProblems={circuitProblems}
      onFixBuild={() => { setAiPanelCollapsed(false); setFixRequests((n) => n + 1); }}
    />
  );

  if (!isAuthed) {
    return (
      <div className={`studio flex items-center justify-center h-screen ${dm ? 'dark bg-[#181b20] text-[#e6e8eb]' : 'bg-[#fcfcfa] text-[#191e25]'}`}>
        <span className="text-sm opacity-70">{authResolved ? 'Redirecting to sign in…' : 'Checking session…'}</span>
      </div>
    );
  }

  return (
    <div
      className={`studio flex flex-col h-screen overflow-hidden ${dm ? 'dark bg-[#181b20] text-[#e6e8eb]' : 'bg-[#fcfcfa] text-[#191e25]'}`}
      style={{ fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {activeView === 'simulation' && (
        <a href={`#${CANVAS_ID}`} className="skip-link" onClick={(e) => { e.preventDefault(); focusCircuit(); }}>Skip to circuit</a>
      )}
      <header className="studio-head">
        <div className="studio-project">
          <a href="/" className="wordmark" aria-label="SimuIDE Sandbox, back to Learn">
            <img src="/curriculum/preview/assets/mark.svg" alt="" />
            <span>SimuIDE <b>Sandbox</b></span>
          </a>
          <MenuBar projectName={projectName} cloudSaveEnabled={cloudSaveEnabled} checkedItems={{ 'Show Grid': showGrid, 'Snap to Grid': snapToGrid, 'Component Panel': partsPanelOpen }} onMenuAction={handleMenuAction} />
        </div>
        <nav className="studio-switch" aria-label="Workspace">
          <button aria-pressed={activeView === 'simulation'} onClick={() => setActiveView('simulation')}><CircuitBoard /> Circuit</button>
          <button aria-pressed={activeView === 'code-editor'} onClick={() => setActiveView('code-editor')}><Code2 /> Code</button>
        </nav>
        <div
          className="studio-actions relative" ref={settingsRef}
          onKeyDown={(e) => {
            if (e.key !== 'Escape' || !(settingsOpen || profileMenuOpen)) return;
            e.stopPropagation();
            e.currentTarget.querySelector<HTMLElement>(settingsOpen ? '[title="Settings"]' : '[data-profile]')?.focus();
            setSettingsOpen(false);
            setProfileMenuOpen(false);
          }}
        >
          <a className="studio-tool" href="/" title="Go to Home screen"><Home /><span>Home</span></a>
          <a className="studio-tool" href="/curriculum/preview/index.html" title="Open Guided Lab Canvas"><BookOpen /><span>Lab Canvas</span></a>
          <a className="studio-tool" href="/sandbox" aria-current="page" title="Free Sandbox (current)"><CircuitBoard /><span>Sandbox</span></a>
          {isAuthed && (
          <div className="relative">
            <button
              className="studio-tool"
              data-profile
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((o) => !o)}
              title={
                firebaseUser
                  ? `Signed in as ${firebaseUser.displayName || firebaseUser.email}`
                  : authUser
                    ? `Signed in as @${authUser.username}`
                    : `Guest · ${formatRemaining(guestStatus.remainingMs)} left`
              }
            >
              {firebaseUser?.photoURL ? (
                <img src={firebaseUser.photoURL} alt="" className="w-5 h-5 rounded-full object-cover" referrerPolicy="no-referrer" />
              ) : guestStatus.active && !firebaseUser && !authUser ? (
                <span className="w-5 h-5 rounded-full bg-[#e05315] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">G</span>
              ) : (
                <User />
              )}
              <span>
                {firebaseUser
                  ? (firebaseUser.displayName?.split(' ')[0] || 'Google')
                  : authUser
                    ? `@${authUser.username}`
                    : 'Guest'}
              </span>
            </button>
            {profileMenuOpen && (
              <div className={`absolute right-0 top-full mt-1.5 w-[224px] rounded-xl shadow-xl z-[110] p-2 border ${dm ? 'bg-[#1f232a] border-white/15 text-[#f1f4f9]' : 'bg-white border-[#e1e3e2] text-[#191e25]'}`}>
                <div className="flex items-center gap-2.5 px-2 py-2">
                  {firebaseUser?.photoURL ? (
                    <img src={firebaseUser.photoURL} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" />
                  ) : guestStatus.active && !firebaseUser && !authUser ? (
                    <span className="w-8 h-8 rounded-full bg-[#e05315] text-white text-[13px] font-bold inline-flex items-center justify-center shrink-0">G</span>
                  ) : (
                    <User size={20} className="shrink-0 opacity-70" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-bold truncate">
                      {firebaseUser?.displayName || (authUser ? `@${authUser.username}` : 'Guest')}
                    </div>
                    <div className="text-[11px] opacity-65 truncate">
                      {firebaseUser?.email || authUser?.email || `${formatRemaining(guestStatus.remainingMs)} left · 1h/24h pass`}
                    </div>
                  </div>
                </div>
                <div className={`h-px my-1 ${dm ? 'bg-white/10' : 'bg-[#e1e3e2]'}`} />
                <button
                  type="button"
                  onClick={async () => {
                    signingOutRef.current = true;
                    setProfileMenuOpen(false);
                    if (firebaseUser) await signOutFirebase();
                    if (authUser) { logoutAccount(); setAuthUser(null); }
                    if (guestStatus.active) {
                      const rec = readGuestRecord();
                      if (rec) {
                        rec.expiresAt = Date.now() - 1;
                        localStorage.setItem('simuide.guest.v1', JSON.stringify(rec));
                        setGuestStatus(computeGuestStatus(rec));
                      }
                    }
                    window.location.replace('/');
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[12.5px] font-semibold ${dm ? 'text-[#f87171]' : 'text-[#dc2626]'} hover:bg-[#dc2626]/10`}
                >
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            )}
          </div>
          )}
          <button id="studioTheme" role="switch" aria-label="Dark mode" aria-checked={dm} className="studio-tool" onClick={toggleDarkMode} title={dm ? 'Switch to light mode' : 'Switch to dark mode'}>
            <Sun /><Moon />
          </button>
          <button className="studio-tool" onClick={() => setSettingsOpen((s) => !s)} aria-expanded={settingsOpen} title="Settings">
            <Settings />
          </button>
          <button className="studio-tool studio-pico" aria-expanded={!aiPanelCollapsed} title="Toggle Pico assistant" onClick={() => setAiPanelCollapsed((c) => !c)}>
            <span className="studio-tv" aria-hidden="true"><span className="tv-shell" /></span> Ask Pico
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
      </header>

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
        panelOpen={activeView === 'simulation' ? partsPanelOpen : filesOpen}
        onTogglePanel={() => activeView === 'simulation' ? setPartsPanelOpen(o => !o) : setFilesOpen(o => !o)}
        onSaveProject={() => projectFiles.save()}
        codeTools={<ArduinoToolbar darkMode={darkMode} />}
        activeView={activeView}
        boardName={hasUno ? 'Arduino Uno' : ''}
      />

      <main className="studio-body flex flex-1 overflow-hidden">
        {activeView === 'code-editor' ? (
          filesOpen && <Sidebar
            onOpenFile={(node) => { if (node.type === 'file') { openFile(node.id); if (window.innerWidth < 820) setFilesOpen(false); } }}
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
                inspectorOpen={inspectorOpen}
                onInspectorOpenChange={setInspectorOpen}
                onAction={handleMenuAction}
              />
              {simError && (
                <div
                  role="alert"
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
              <div className="flex-1 overflow-hidden">
                <Suspense fallback={<div className="flex h-full items-center justify-center text-[13px] opacity-70">Loading editor…</div>}>
                  <Editor
                    tabs={tabs}
                    activeTabId={activeFileId}
                    onTabSelect={setActiveFileId}
                    onTabClose={closeTab}
                    onContentChange={(id, content) => useProjectStore.getState().setFileContent(id, content)}
                    welcome={{ files, onNewProject: () => handleMenuAction('New Project'), onOpenProject: projectFiles.open, onOpenFile: openFile, onLoadExample: loadExample }}
                    darkMode={darkMode}
                  />
                </Suspense>
              </div>
            </>
          )}
          {bottomPanel}
        </div>

        <AIPanel
          onBuild={build.verify}
          onRun={() => { build.stopSimulation(); void build.simulate(); }}
          onShowCanvas={() => setActiveView('simulation')}
          onShowSketch={id => { openFile(id); setActiveView('code-editor'); }}
          collapsed={aiPanelCollapsed}
          onToggleCollapse={() => setAiPanelCollapsed(c => !c)}
          fixRequests={fixRequests}
          darkMode={darkMode}
        />
      </main>

      {helpDialog === 'examples' && <ExamplesDialog onPick={loadExample} onPickTemplate={loadTemplate} onClose={() => setHelpDialog(null)} darkMode={darkMode} />}
      {shareLink && <ShareLinkDialog link={shareLink} onClose={() => setShareLink(null)} darkMode={darkMode} />}
      {offered && (
        <SharedProjectDialog
          shared={offered}
          onOpen={acceptShared}
          onSaveAndOpen={() => { projectFiles.save(); acceptShared(); }}
          onClose={() => { setOffered(null); report('Kept your own project'); }}
          darkMode={darkMode}
        />
      )}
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
