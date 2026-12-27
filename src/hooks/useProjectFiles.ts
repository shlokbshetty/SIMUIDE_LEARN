import { useCallback, useEffect } from 'react';
import JSZip from 'jszip';
import { useProjectStore, type CloudLink } from '../project/projectStore';
import type { Project } from '../project/types';
import { fromJSON, parseProject, PROJECT_FILE_EXTENSION, stringifyProject, toJSON, type LoadResult } from '../project/serialize';
import { loadCircuit, saveCircuit } from '../api/circuits';
import { downloadBlob, downloadText, fileNameFor, pickTextFile } from '../lib/browserFiles';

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

/** Build a KiCad-compatible S-expression netlist (.net) from project parts & wires. */
export function buildKicadNetlist(project: Pick<Project, 'name' | 'parts' | 'wires'>): string {
  const partMap = new Map(project.parts.map((p) => [p.id, p]));
  const compLines = project.parts.map(
    (p) => `    (comp (ref "${p.label}") (value "${p.attrs?.value || p.type}") (footprint "SimuIDE:${p.type}"))`
  );
  const netLines = project.wires.map((w, i) => {
    const a = partMap.get(w.from.partId)?.label || w.from.partId;
    const b = partMap.get(w.to.partId)?.label || w.to.partId;
    return `    (net (code "${i + 1}") (name "Net-${a}-${w.from.pin}") (node (ref "${a}") (pin "${w.from.pin}")) (node (ref "${b}") (pin "${w.to.pin}")))`;
  });
  return [
    `(export (version "E")`,
    `  (design (source "${project.name}") (tool "SimuIDE"))`,
    `  (components`,
    ...compLines,
    `  )`,
    `  (nets`,
    ...netLines,
    `  )`,
    `)`,
  ].join('\n');
}

/** Build a Fritzing-compatible XML sketch/module netlist (.fz) from project parts & wires. */
export function buildFritzingExport(project: Pick<Project, 'name' | 'parts' | 'wires'>): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const instances = project.parts.map(
    (p) => `    <instance moduleIdRef="${esc(p.type)}" modelIndex="${esc(p.id)}" path="${esc(p.label)}"><title>${esc(p.label)}</title><views><breadboardView><geometry x="${p.x}" y="${p.y}" /></breadboardView></views></instance>`
  );
  const conns = project.wires.map(
    (w) => `    <wire from="${esc(w.from.partId)}:${esc(w.from.pin)}" to="${esc(w.to.partId)}:${esc(w.to.pin)}" color="${esc(w.color)}" />`
  );
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<module fritzingVersion="0.9.10" name="${esc(project.name)}">`,
    `  <instances>`,
    ...instances,
    `  </instances>`,
    `  <connections>`,
    ...conns,
    `  </connections>`,
    `</module>`,
  ].join('\n');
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

  const exportNetlist = useCallback(() => {
    const project = useProjectStore.getState().getProject();
    if (project.parts.length === 0) { report('No parts to export'); return; }
    downloadText(buildKicadNetlist(project), `${fileNameFor(project.name)}.net`, 'text/plain');
    report('KiCad / Netlist (.net) exported');
  }, [report]);

  const exportFritzing = useCallback(() => {
    const project = useProjectStore.getState().getProject();
    if (project.parts.length === 0) { report('No parts to export'); return; }
    downloadText(buildFritzingExport(project), `${fileNameFor(project.name)}.fz`, 'application/xml');
    report('Fritzing (.fz) exported');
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

  return { save, open, exportZip, exportSvg, exportBom, exportNetlist, exportFritzing, saveToCloud, openFromCloud };
}
