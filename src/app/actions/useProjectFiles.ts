import { useCallback, useEffect } from 'react';
import JSZip from 'jszip';
import { useProjectStore } from '../../project/projectStore';
import { fromJSON, parseProject, PROJECT_FILE_EXTENSION, stringifyProject, toJSON, type LoadResult } from '../../project/serialize';
import { loadCircuit, saveCircuit } from '../../api/circuits';
import { downloadBlob, downloadText, fileNameFor, pickTextFile } from './browserFiles';

const AUTOSAVE_KEY = 'simuide-project';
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

/** Keeps a copy of the project in local storage as it changes. */
export function useAutosave(): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useProjectStore.subscribe((s, prev) => {
      if (s.parts === prev.parts && s.wires === prev.wires && s.files === prev.files && s.name === prev.name) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(AUTOSAVE_KEY, stringifyProject(useProjectStore.getState().getProject()));
        } catch {
          // Storage full or blocked: the project still lives in memory.
        }
      }, AUTOSAVE_DELAY_MS);
    });
    return () => { clearTimeout(timer); unsubscribe(); };
  }, []);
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

  const open = useCallback(async () => {
    const picked = await pickTextFile('.json,application/json');
    if (!picked) return;
    try {
      apply(parseProject(picked.text), picked.name);
    } catch (err) {
      report(`Could not open ${picked.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [apply, report]);

  const exportZip = useCallback(async () => {
    const project = useProjectStore.getState().getProject();
    const zip = new JSZip();
    const base = fileNameFor(project.name);
    const folder = zip.folder(base) ?? zip;
    project.files.forEach((f) => folder.file(f.name, f.content));
    zip.file(`project${PROJECT_FILE_EXTENSION}`, stringifyProject(project));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${base}.zip`);
    report('Project exported as ZIP');
  }, [report]);

  const exportSvg = useCallback(() => {
    const svg = document.querySelector('#circuit-canvas-container svg');
    if (!svg) { report('Open the circuit view to export it'); return; }
    downloadText(new XMLSerializer().serializeToString(svg), 'schematic.svg', 'image/svg+xml');
    report('Exported the circuit as SVG');
  }, [report]);

  const exportBom = useCallback(() => {
    const { parts } = useProjectStore.getState();
    if (parts.length === 0) { report('No parts to list'); return; }
    downloadText(parts.map((p) => `${p.label}\t${p.type}`).join('\n'), 'bill-of-materials.txt', 'text/plain');
    report('Bill of materials exported');
  }, [report]);

  const saveToCloud = useCallback(async () => {
    const store = useProjectStore.getState();
    const name = window.prompt('Project name:', store.name);
    if (!name) return;
    store.setName(name);
    try {
      await saveCircuit({ projectName: name, project: toJSON(useProjectStore.getState().getProject()) });
      report('Project saved to the cloud');
    } catch (err) {
      report(`Cloud save failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [report]);

  const openFromCloud = useCallback(async (id: string) => {
    try {
      const { circuit } = await loadCircuit(id);
      apply(fromJSON(circuit), `"${circuit.projectName}"`);
    } catch (err) {
      report(`Could not open the cloud project: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [apply, report]);

  return { save, open, exportZip, exportSvg, exportBom, saveToCloud, openFromCloud };
}
