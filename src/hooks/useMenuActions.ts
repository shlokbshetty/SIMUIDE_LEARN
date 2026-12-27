import { useCallback, useEffect } from 'react';
import type React from 'react';
import { useProjectStore } from '../project/projectStore';
import { ALIGN_ACTIONS, alignParts, DISTRIBUTE_ACTIONS, distributeParts } from '../features/canvas/arrange';
import { isDialogOpen, isPartControl, keepFocusOnCanvas } from '../features/canvas/keyboard';
import { requestFormat } from '../features/editor/formatEvent';

export type ActiveView = 'simulation' | 'code-editor';

interface MenuDeps {
  report: (msg: string) => void;
  activeView: ActiveView;
  setActiveView: (v: ActiveView) => void;
  setActiveTool: (t: string) => void;
  cancelPlacing: () => void;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  toggleGrid: () => void;
  toggleSnap: () => void;
  toggleComponentPanel: () => void;
  findComponent: () => void;
  showExamples: () => void;
  showAbout: () => void;
  toggleDarkMode: () => void;
  openSettings: () => void;
  openCloudDialog: () => void;
  cloudSaveEnabled?: boolean;
  showSerial: () => void;
  files: {
    save: (askName?: boolean) => void;
    open: () => void;
    exportZip: () => void;
    exportSvg: () => void;
    exportBom: () => void;
    exportNetlist: () => void;
    importWokwi: () => void;
    exportWokwi: () => void;
    copyShareLink: () => void;
    saveToCloud: () => void;
    shareCloudLink: () => void;
  };
  build: { verify: () => void; upload: () => void; simulate: () => void; stopSimulation: () => void; checkWiring: () => void };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** One part by its label, or how many there are. Screen readers skip a message that repeats the last one. */
function describe(ids: string[]): string {
  const only = ids.length === 1 && useProjectStore.getState().parts.find((p) => p.id === ids[0]);
  return only ? only.label : plural(ids.length, 'part');
}

/** Menu bar actions and keyboard shortcuts. */
export function useMenuActions(d: MenuDeps) {
  const { report } = d;
  const store = useProjectStore.getState;

  const undo = useCallback(() => { if (store().undo()) report('Undo'); }, [store, report]);
  const redo = useCallback(() => { if (store().redo()) report('Redo'); }, [store, report]);
  const copy = useCallback(() => {
    const n = store().copySelection();
    report(n ? `Copied ${plural(n, 'part')}` : 'Nothing selected to copy');
  }, [store, report]);
  const cut = useCallback(() => {
    const n = store().cutSelection();
    if (n) keepFocusOnCanvas();
    report(n ? `Cut ${plural(n, 'part')}` : 'Nothing selected to cut');
  }, [store, report]);
  const paste = useCallback(() => {
    const n = store().paste();
    report(n ? `Pasted ${plural(n, 'part')}` : 'Nothing to paste');
  }, [store, report]);
  const duplicate = useCallback(() => {
    const n = store().duplicateSelection();
    report(n ? `Duplicated ${plural(n, 'part')}` : 'Nothing selected to duplicate');
  }, [store, report]);
  /** Align or distribute the selection, by menu label. */
  const arrange = useCallback((action: string) => {
    const { parts, selectedIds, placeParts } = store();
    const selected = parts.filter((p) => selectedIds.includes(p.id));
    const edge = ALIGN_ACTIONS[action];
    const needed = edge ? 2 : 3;
    if (selected.length < needed) {
      report(`Select ${needed} or more parts to ${edge ? 'align' : 'distribute'}`);
      return;
    }
    placeParts(edge ? alignParts(selected, edge) : distributeParts(selected, DISTRIBUTE_ACTIONS[action]));
    report(`${action}: ${plural(selected.length, 'part')}`);
  }, [store, report]);
  const deleteSelection = useCallback(() => {
    const { selectedIds: ids, selectedWireId } = store();
    if (selectedWireId) {
      store().removeWires([selectedWireId]);
      report('Wire deleted');
      keepFocusOnCanvas();
      return;
    }
    if (ids.length === 0) return;
    const name = describe(ids);
    store().removeParts(ids);
    report(`Deleted ${name}`);
    keepFocusOnCanvas();
  }, [store, report]);
  const rotateSelection = useCallback(() => {
    const ids = store().selectedIds;
    if (ids.length === 0) {
      report('Select a part to rotate');
      return;
    }
    store().rotateParts(ids, 90);
    const part = store().parts.find((p) => p.id === ids[0]);
    report(`Rotated ${describe(ids)}${ids.length === 1 && part ? ` to ${part.rotation}°` : ''}`);
  }, [store, report]);
  const selectAll = useCallback(() => {
    store().selectAll();
    report('Selected all parts');
  }, [store, report]);
  const startWire = useCallback(() => {
    d.setActiveTool('wire');
    report('Wire tool: click a pin to start a wire');
  }, [d, report]);

  const handleMenuAction = useCallback((action: string) => {
    if (action in ALIGN_ACTIONS || action in DISTRIBUTE_ACTIONS) { arrange(action); return; }
    switch (action) {
      case 'New Project':
      case 'Close Project':
        // Undo can't bring the old project back, so ask first.
        if (!window.confirm('Start a new project? This replaces the current circuit and sketch.')) break;
        store().newProject();
        report('New project');
        break;
      case 'Open...': d.files.open(); break;
      case 'Save': d.files.save(); break;
      case 'Save As...': d.files.save(true); break;
      case 'Save to Cloud...':
        if (!d.cloudSaveEnabled) { report('Cloud save is disabled on this server'); break; }
        d.files.saveToCloud();
        break;
      case 'Open from Cloud...':
        if (!d.cloudSaveEnabled) { report('Cloud save is disabled on this server'); break; }
        d.openCloudDialog();
        break;
      case 'Share Cloud Link...':
        if (!d.cloudSaveEnabled) { report('Cloud save is disabled on this server'); break; }
        d.files.shareCloudLink();
        break;
      case 'Export Project as ZIP...': d.files.exportZip(); break;
      case 'Export Circuit (SVG)...': d.files.exportSvg(); break;
      case 'Export Netlist (.cir)...': d.files.exportNetlist(); break;
      case 'Import from Wokwi...': d.files.importWokwi(); break;
      case 'Export Wokwi diagram.json...': d.files.exportWokwi(); break;
      case 'Copy Share Link': d.files.copyShareLink(); break;
      case 'Generate BOM...': d.files.exportBom(); break;
      case 'Undo': undo(); break;
      case 'Redo': redo(); break;
      case 'Cut': cut(); break;
      case 'Copy': copy(); break;
      case 'Paste': paste(); break;
      case 'Duplicate': duplicate(); break;
      case 'Delete': deleteSelection(); break;
      case 'Rotate 90°': rotateSelection(); break;
      case 'Select All': selectAll(); break;
      case 'Zoom In': d.setZoom((z) => Math.min(z + 10, 300)); break;
      case 'Zoom Out': d.setZoom((z) => Math.max(z - 10, 25)); break;
      case 'Fit to Window': window.dispatchEvent(new CustomEvent('simuide-reset-view')); break;
      case 'Show Grid': d.toggleGrid(); break;
      case 'Snap to Grid': d.toggleSnap(); break;
      case 'Component Panel': d.toggleComponentPanel(); break;
      case 'Find Component...': d.findComponent(); break;
      case 'Check Circuit': d.build.checkWiring(); break;
      case 'Example Sketches...': d.showExamples(); break;
      case 'About SimuIDE': d.showAbout(); break;
      case 'Serial Monitor': d.showSerial(); break;
      case 'Wire': startWire(); break;
      case 'Run Simulation': d.build.simulate(); break;
      case 'Stop Simulation': d.build.stopSimulation(); break;
      case 'Verify / Compile': d.build.verify(); break;
      case 'Format Code':
        if (!requestFormat(report)) report('Open a sketch file in the Code view to format it');
        break;
      case 'Upload to Board': d.build.upload(); break;
      case 'Dark Mode':
      case 'Light Mode': d.toggleDarkMode(); break;
      case 'Preferences': d.openSettings(); break;
      case 'Clear Canvas':
        store().clearCircuit();
        report('Canvas cleared');
        break;
      default:
        report(`${action} is not available yet`);
    }
  }, [d, store, report, undo, redo, cut, copy, paste, duplicate, arrange, deleteSelection, rotateSelection, selectAll, startWire]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target;
    // A slider has no text to undo or copy, so the canvas shortcuts apply.
    const typing = (target instanceof HTMLInputElement && target.type !== 'range') || target instanceof HTMLTextAreaElement
      || (target instanceof HTMLElement && target.isContentEditable);
    const interactive = typing || target instanceof HTMLButtonElement || target instanceof HTMLSelectElement
      || target instanceof HTMLAnchorElement || isPartControl(e);
    const onCanvas = d.activeView === 'simulation' && !typing && !isDialogOpen();
    const key = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (key === 's') { e.preventDefault(); d.files.save(e.shiftKey); return; }
      if (key === 'o') { e.preventDefault(); d.files.open(); return; }
      if (key === 'n') { e.preventDefault(); handleMenuAction('New Project'); return; }
      if (key === 'r' && !e.shiftKey) { e.preventDefault(); d.build.verify(); return; }
      if (key === 'u') { e.preventDefault(); d.build.upload(); return; }
      if (key === ',') { e.preventDefault(); d.openSettings(); return; }
      if (key === 'm' && e.shiftKey) { e.preventDefault(); d.showSerial(); return; }
      if (key === 'g' && !typing) { e.preventDefault(); d.toggleGrid(); return; }
      if (!onCanvas) return; // the code editor has its own undo and clipboard
      if (key === 'h' && e.shiftKey) { e.preventDefault(); window.dispatchEvent(new CustomEvent('simuide-reset-view')); }
      else if (key === 'f') { e.preventDefault(); d.findComponent(); }
      else if (key === '+' || key === '=') { e.preventDefault(); d.setZoom((z) => Math.min(z + 10, 300)); }
      else if (key === '-' || key === '_') { e.preventDefault(); d.setZoom((z) => Math.max(z - 10, 25)); }
      else if (key === 'z') { e.preventDefault(); undo(); }
      else if (key === 'y') { e.preventDefault(); redo(); }
      else if (key === 'c') { e.preventDefault(); copy(); }
      else if (key === 'x') { e.preventDefault(); cut(); }
      else if (key === 'v') { e.preventDefault(); paste(); }
      else if (key === 'd') { e.preventDefault(); duplicate(); }
      else if (key === 'a') { e.preventDefault(); selectAll(); }
      return;
    }
    // By position: with Alt held, a Mac types another character.
    if (e.shiftKey && e.altKey && e.code === 'KeyF') { e.preventDefault(); handleMenuAction('Format Code'); return; }
    if (e.key === 'F5') { e.preventDefault(); d.build.simulate(); return; }
    if (e.key === 'F6') { e.preventDefault(); d.build.stopSimulation(); return; }
    if (!onCanvas) return;
    if (e.key === 'Escape') { d.cancelPlacing(); d.setActiveTool('select'); report('Ready'); }
    else if (key === 'w') startWire();
    else if (key === 'r' && !e.altKey) rotateSelection();
    else if (e.key === ' ' && !interactive) { e.preventDefault(); d.setActiveTool('pan'); report('Pan tool: drag to pan canvas'); }
    else if (e.key === 'Delete' || e.key === 'Backspace') deleteSelection();
  }, [d, handleMenuAction, undo, redo, copy, cut, paste, duplicate, selectAll, startWire, rotateSelection, deleteSelection, report]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { handleMenuAction, undo, redo, rotateSelection };
}
