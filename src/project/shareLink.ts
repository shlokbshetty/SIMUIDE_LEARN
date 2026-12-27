/**
 * Links that hold a whole project, so sharing needs no server. The data is
 * after the "#", which browsers never send to one.
 */
import { fromJSON, toJSON, type LoadResult } from './serialize';
import type { Project } from './types';

const PARAM = '#circuit=';
const FORMAT = '1';
/** Some chat and mail apps cut links longer than this. */
export const LONG_LINK = 8_000;
export const MAX_LINK = 64_000;
/** Most a link may unpack to, so that a small one can't fill the memory. */
const MAX_UNPACKED_BYTES = 2_000_000;

export class ShareLinkError extends Error {}

const damaged = () => new ShareLinkError('This share link is damaged or incomplete.');

/** Random ids don't compress, so give everything a short one. */
function withShortIds(p: Project): Project {
  const parts = new Map(p.parts.map((x, i) => [x.id, `p${i}`]));
  const files = new Map(p.files.map((f, i) => [f.id, `f${i}`]));
  const end = (e: { partId: string; pin: string }) => ({ ...e, partId: parts.get(e.partId) ?? '' });
  return {
    ...p,
    parts: p.parts.map((x) => ({ ...x, id: parts.get(x.id)! })),
    wires: p.wires.map((w, i) => ({ ...w, id: `w${i}`, from: end(w.from), to: end(w.to) })),
    files: p.files.map((f) => ({ ...f, id: files.get(f.id)! })),
    mainFileId: files.get(p.mainFileId) ?? '',
  };
}

const toBase64Url = (bytes: Uint8Array) => {
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64Url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** Run bytes through a (de)compressor, up to a number of bytes. */
async function pipe(bytes: Uint8Array, through: CompressionStream | DecompressionStream, limit = Infinity): Promise<Uint8Array> {
  const reader = new Blob([bytes]).stream().pipeThrough(through).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      void reader.cancel().catch(() => undefined);
      throw new ShareLinkError('The circuit in this link is too large to open.');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}

export async function createShareLink(project: Project, origin: string): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(toJSON(withShortIds(project))));
  const link = json.length > MAX_UNPACKED_BYTES ? null
    : `${origin}/sandbox${PARAM}${FORMAT}.${toBase64Url(await pipe(json, new CompressionStream('deflate-raw')))}`;
  if (!link || link.length > MAX_LINK) {
    throw new ShareLinkError('This project is too large for a link. Save it as a file and send that instead.');
  }
  return link;
}

/** The project data in a URL's hash, or null if it has none. */
export function sharedData(hash: string): string | null {
  return hash.startsWith(PARAM) ? hash.slice(PARAM.length) : null;
}

export async function readSharedData(data: string): Promise<LoadResult> {
  const m = /^(\d+)\.([A-Za-z0-9_-]+)$/.exec(data);
  if (!m) throw damaged();
  if (m[1] !== FORMAT) throw new ShareLinkError('This link was made by a newer version of SimuIDE.');
  try {
    const bytes = await pipe(fromBase64Url(m[2]), new DecompressionStream('deflate-raw'), MAX_UNPACKED_BYTES);
    return fromJSON(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch (err) {
    throw err instanceof ShareLinkError ? err : damaged();
  }
}

// ── Waiting for sign-in ────────────────────────────────────────────────────

const PENDING_KEY = 'simuide-shared-circuit';

/** Keep a shared project in this tab while its reader signs in, rather than in an address the server sees. */
export function holdSharedData(data: string): void {
  try { sessionStorage.setItem(PENDING_KEY, data); } catch { /* storage blocked: the link has to be opened again */ }
}

/** Take the shared project from the address, or the one kept during sign-in. Each is offered once. */
export function takeSharedData(): string | null {
  const data = sharedData(window.location.hash);
  if (data !== null) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  try {
    const held = sessionStorage.getItem(PENDING_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    return data ?? held;
  } catch {
    return data;
  }
}
