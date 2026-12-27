import JSZip from 'jszip';
import { checkNewFile, isIno } from './fileNames';
import { newId } from './ids';
import { fromJSON, parseProject, PROJECT_FORMAT, PROJECT_FILE_EXTENSION, PROJECT_VERSION, type LoadResult } from './serialize';
import type { SketchFile } from './types';
import { fromWokwi, WokwiFormatError } from './wokwi';

const baseName = (path: string) => path.split('/').pop()!;

/** Read a project downloaded from Wokwi: its diagram.json and sketch files. */
export async function readWokwiZip(data: ArrayBuffer | Uint8Array, name: string): Promise<LoadResult> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(data);
  } catch {
    throw new WokwiFormatError('The file is not a valid ZIP.');
  }
  const entries = Object.values(zip.files).filter((f) => !f.dir);
  // Our own ZIP holds the whole project as well.
  const own = entries.find((f) => f.name.endsWith(PROJECT_FILE_EXTENSION));
  if (own) return parseProject(await own.async('string'));

  const diagram = entries.find((f) => baseName(f.name) === 'diagram.json');
  if (!diagram) throw new WokwiFormatError('The ZIP has no diagram.json.');
  let raw: unknown;
  try {
    raw = JSON.parse(await diagram.async('string'));
  } catch {
    throw new WokwiFormatError('The diagram.json is not valid JSON.');
  }
  const { parts, wires, warnings } = fromWokwi(raw);

  const folder = diagram.name.slice(0, -'diagram.json'.length);
  const files: SketchFile[] = [];
  const skipped: string[] = [];
  for (const entry of entries.filter((f) => f !== diagram && f.name.startsWith(folder))) {
    const file = entry.name.slice(folder.length);
    if (file === 'libraries.txt') {
      const libraries = (await entry.async('string')).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
      if (libraries.length > 0) warnings.push(`The sketch uses these libraries: ${libraries.join(', ')}`);
    } else if (/\.(ino|h|hpp|c|cpp|S|py|rs)$/.test(file)) {
      const checked = checkNewFile(file, files);
      if ('error' in checked) skipped.push(file);
      else files.push({ id: newId(), name: checked.name, content: await entry.async('string') });
    }
  }
  if (skipped.length > 0) warnings.push(`Skipped files that can't be used here: ${skipped.join(', ')}`);
  const result = fromJSON({
    format: PROJECT_FORMAT, version: PROJECT_VERSION, name, parts, wires, files, mainFileId: files.find((f) => isIno(f.name))?.id ?? '',
  });
  return { project: result.project, warnings: [...warnings, ...result.warnings] };
}
