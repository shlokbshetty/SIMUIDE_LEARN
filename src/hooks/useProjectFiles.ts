import { useCallback, useEffect } from 'react';
import JSZip from 'jszip';
import { useProjectStore, type CloudLink } from '../project/projectStore';
import { fromJSON, parseProject, PROJECT_FILE_EXTENSION, stringifyProject, toJSON, type LoadResult } from '../project/serialize';
import { exportSpiceNetlist } from '../project/netlistExport';
import { createShareLink } from '../project/shareLink';
import { fromWokwi, isWokwiDiagram, toWokwi } from '../project/wokwi';
import { readWokwiZip } from '../project/wokwiZip';
import { circuitSvg } from '../features/canvas/exportSvg';
import { describeValue } from '../features/canvas/partProperties';
import { loadCircuit, loadSharedCircuit, saveCircuit, shareCircuit } from '../api/circuits';
import { downloadBlob, downloadText, fileNameFor, pickFile } from '../lib/browserFiles';

const AUTOSAVE_KEY = 'simuide-project';
const CLOUD_LINK_KEY = 'simuide-cloud-link';
const AUTOSAVE_DELAY_MS = 500;

/** Restore the last session's project from local storage, if there is one. */
export function restoreAutosave(): LoadResult | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    return raw ? parseProject(raw) : null;
  } catch {
    return null;
  }
}

/** The cloud copy the restored project belongs to, so saving again updates it. */
export function restoreCloudLink(): CloudLink | null {
  try {
    const link = JSON.parse(localStorage.getItem(CLOUD_LINK_KEY) ?? 'null');
    return typeof link?.id === 'string' && typeof link.name === 'string' ? { id: link.id, name: link.name } : null;
  } catch {
    return null;
  }
}

/** Keeps a copy of the project in local storage as it changes. */
export function useAutosave(): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useProjectStore.subscribe((s, prev) => {
      if (s.parts === prev.parts && s.wires === prev.wires && s.files === prev.files && s.name === prev.name
        && s.cloud === prev.cloud) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          const store = useProjectStore.getState();
          localStorage.setItem(AUTOSAVE_KEY, stringifyProject(store.getProject()));
          if (store.cloud) localStorage.setItem(CLOUD_LINK_KEY, JSON.stringify(store.cloud));
          else localStorage.removeItem(CLOUD_LINK_KEY);
        } catch {
          // Storage full or blocked: the project still lives in memory.
        }
      }, AUTOSAVE_DELAY_MS);
    });
    return () => { clearTimeout(timer); unsubscribe(); };
  }, []);
}

/** The same name updates the project's cloud copy; a new name makes a separate one, like Save As. */
export async function saveProjectToCloud(name: string): Promise<'updated' | 'created'> {
  const before = useProjectStore.getState();
  before.setName(name);
  const existing = before.cloud?.name === name ? before.cloud : null;
  const { id } = await saveCircuit({ _id: existing?.id, projectName: name, project: toJSON(useProjectStore.getState().getProject()) });
  // Another project may have been opened while this one was being saved.
  const now = useProjectStore.getState();
  if (now.mainFileId === before.mainFileId && now.cloud === before.cloud) now.setCloud({ id, name });
  return id === existing?.id ? 'updated' : 'created';
}

/** The canvas listens for this. It waits a moment so that the new parts are there to fit. */
const fitView = () => setTimeout(() => window.dispatchEvent(new CustomEvent('simuide-reset-view')), 0);

/** A Wokwi diagram, or null for anything else, which the project reader then explains. */
function parseDiagram(text: string): unknown {
  try {
    const raw: unknown = JSON.parse(text);
    return isWokwiDiagram(raw) ? raw : null;
  } catch {
    return null;
  }
}

/** Save, open and export actions. All of them go through serialize.ts. */
export function useProjectFiles(report: (msg: string) => void) {
  const apply = useCallback((result: LoadResult, from: string) => {
    useProjectStore.getState().loadProject(result.project);
    report([`Opened ${from}`, ...result.warnings].join(' · '));
  }, [report]);

  const save = useCallback((askName = false) => {
    const store = useProjectStore.getState();
    if (askName) {
      const name = window.prompt('Project name:', store.name);
      if (!name) return;
      store.setName(name);
    }
    const project = useProjectStore.getState().getProject();
    downloadText(stringifyProject(project), `${fileNameFor(project.name)}${PROJECT_FILE_EXTENSION}`);
    report('Project saved');
  }, [report]);

  /** Open a project file, a Wokwi diagram.json (the circuit only) or a Wokwi ZIP. */
  const openFile = useCallback(async (accept: string) => {
    const file = await pickFile(accept);
    if (!file) return;
    try {
      if (/\.zip$/i.test(file.name)) {
        const result = await readWokwiZip(await file.arrayBuffer(), file.name.replace(/\.zip$/i, ''));
        // Undo can't bring the old project back, so ask first.
        if (!window.confirm(`Open ${file.name}? This replaces the current circuit and sketch.`)) return;
        apply(result, file.name);
        fitView();
        return;
      }
      const text = await file.text();
      const diagram = parseDiagram(text);
      if (!diagram) { apply(parseProject(text), file.name); return; }
      const { parts, wires, warnings } = fromWokwi(diagram);
      useProjectStore.getState().replaceCircuit(parts, wires);
      fitView();
      report([`Imported the circuit from ${file.name}. Your sketch is unchanged`, ...warnings].join(' · '));
    } catch (err) {
      report(`Could not open ${file.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [apply, report]);
  const open = useCallback(() => openFile('.json,application/json'), [openFile]);
  const importWokwi = useCallback(() => openFile('.json,.zip,application/json,application/zip'), [openFile]);

  const exportWokwi = useCallback(() => {
    const project = useProjectStore.getState().getProject();
    if (project.parts.length === 0) { report('No parts to export'); return; }
    const { diagram, warnings } = toWokwi(project);
    downloadText(JSON.stringify(diagram, null, 2), 'diagram.json');
    report(['Exported diagram.json. Copy your sketch to Wokwi separately, or export a ZIP', ...warnings].join(' · '));
  }, [report]);

  /** A link that holds the whole project, or null (and a message) if it is too large. */
  const makeShareLink = useCallback(async (): Promise<string | null> => {
    try {
      return await createShareLink(useProjectStore.getState().getProject(), window.location.origin);
    } catch (err) {
      report(`Could not make a share link: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  }, [report]);

  const openShared = useCallback((result: LoadResult) => {
    apply(result, `shared "${result.project.name}"`);
    fitView();
  }, [apply]);

  const exportZip = useCallback(async () => {
    const project = useProjectStore.getState().getProject();
    const zip = new JSZip();
    const base = fileNameFor(project.name);
    const folder = zip.folder(base) ?? zip;
    project.files.forEach((f) => folder.file(f.name, f.content));
    const { diagram, warnings } = toWokwi(project);
    folder.file('diagram.json', JSON.stringify(diagram, null, 2));
    zip.file(`project${PROJECT_FILE_EXTENSION}`, stringifyProject(project));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${base}.zip`);
    report(['Project exported as ZIP', ...warnings].join(' · '));
  }, [report]);

  const exportSvg = useCallback(() => {
    const svg = document.querySelector<SVGSVGElement>('#circuit-canvas-container svg');
    if (!svg) { report('Open the circuit view to export it'); return; }
    const { parts } = useProjectStore.getState();
    if (parts.length === 0) { report('No parts to export'); return; }
    downloadText(circuitSvg(svg, parts), 'schematic.svg', 'image/svg+xml');
    report('Exported the circuit as SVG');
  }, [report]);

  const exportBom = useCallback(() => {
    const { parts } = useProjectStore.getState();
    if (parts.length === 0) { report('No parts to list'); return; }
    downloadText(parts.map((p) => `${p.label}\t${p.type}\t${describeValue(p)}`.trimEnd()).join('\n'), 'bill-of-materials.txt', 'text/plain');
    report('Bill of materials exported');
  }, [report]);

  const exportNetlist = useCallback(() => {
    const project = useProjectStore.getState().getProject();
    if (project.parts.length === 0) { report('No parts to export'); return; }
    const fileName = `${fileNameFor(project.name)}.cir`;
    downloadText(exportSpiceNetlist(project), fileName, 'text/plain');
    report(`Netlist exported as ${fileName}`);
  }, [report]);

  const saveToCloud = useCallback(async () => {
    const store = useProjectStore.getState();
    const name = window.prompt('Project name:', store.name);
    if (!name) return;
    try {
      report(await saveProjectToCloud(name) === 'updated' ? 'Cloud copy updated' : 'Project saved to the cloud');
    } catch (err) {
      report(`Cloud save failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [report]);

  const openFromCloud = useCallback(async (id: string) => {
    try {
      const { circuit } = await loadCircuit(id);
      apply(fromJSON(circuit), `"${circuit.projectName}"`);
      useProjectStore.getState().setCloud({ id, name: circuit.projectName });
    } catch (err) {
      report(`Could not open the cloud project: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [apply, report]);

  const shareCloudLink = useCallback(async () => {
    try {
      const store = useProjectStore.getState();
      let cloudId = store.cloud?.id;
      if (!cloudId) {
        const name = window.prompt('Name this project before sharing:', store.name);
        if (!name) return;
        await saveProjectToCloud(name);
        cloudId = useProjectStore.getState().cloud?.id;
      }
      if (!cloudId) return;
      const { shareId } = await shareCircuit(cloudId);
      const url = `${window.location.origin}/sandbox?share=${encodeURIComponent(shareId)}`;
      try { await navigator.clipboard?.writeText(url); } catch { /* clipboard may be blocked */ }
      report(`Share link ready: ${url}`);
      window.prompt('Copy this shareable circuit link:', url);
    } catch (err) {
      report(`Could not create share link: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [report]);

  const openSharedCircuit = useCallback(async (shareId: string) => {
    try {
      const { circuit } = await loadSharedCircuit(shareId);
      apply(fromJSON(circuit), `shared "${circuit.projectName}"`);
      // Load as an independent local copy so viewers do not overwrite the owner's cloud record.
      useProjectStore.getState().setCloud(null);
    } catch (err) {
      report(`Could not open shared circuit: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [apply, report]);

  return { save, open, importWokwi, exportWokwi, makeShareLink, openShared, exportZip, exportSvg, exportBom, exportNetlist, saveToCloud, openFromCloud, shareCloudLink, openSharedCircuit };
}
