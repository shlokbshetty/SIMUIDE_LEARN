import { useEffect, useRef, useState } from 'react';
import type { LoadResult } from '../../project/serialize';
import { LONG_LINK } from '../../project/shareLink';
import { Dialog } from './HelpDialogs';

const primary = 'px-3 py-1.5 rounded-md text-[12px] font-semibold bg-[#c84b14] text-white hover:bg-[#ae3f0f]';
const secondary = (dm: boolean) =>
  `px-3 py-1.5 rounded-md text-[12px] font-medium border ${dm ? 'border-white/15 hover:bg-white/10' : 'border-[#d0d5d3] hover:bg-[#eef0ef]'}`;

/** The link to the current project, already copied where the browser allows it. */
export function ShareLinkDialog({ link, onClose, darkMode }: { link: string; onClose: () => void; darkMode: boolean }) {
  const [copied, setCopied] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setBlocked(false);
    } catch {
      setBlocked(true);
      field.current?.select();
    }
  };
  useEffect(() => {
    let open = true;
    navigator.clipboard?.writeText(link).then(() => { if (open) setCopied(true); }, () => undefined);
    return () => { open = false; };
  }, [link]);
  return (
    <Dialog title="Share this project" onClose={onClose} darkMode={darkMode}>
      <p>Anyone with this link can read the circuit and all of its code, including any passwords in the sketch. The link is a copy: later changes are not added to it.</p>
      <div className="flex gap-2 mt-3">
        <input
          ref={field} readOnly value={link} aria-label="Share link" onFocus={(e) => e.target.select()}
          className={`flex-1 min-w-0 rounded-md border px-2 py-1.5 font-mono text-[11.5px] ${darkMode ? 'bg-[#252a32] border-white/15' : 'bg-[#fcfcfa] border-[#d0d5d3]'}`}
        />
        <button type="button" onClick={() => void copy()} className={primary}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      {blocked && <p role="status" className="mt-2 opacity-75">Your browser blocked copying. The link is selected, so press Ctrl+C.</p>}
      {link.length > LONG_LINK && (
        <p role="note" className={`mt-3 ${darkMode ? 'text-[#fbbf24]' : 'text-[#92400e]'}`}>
          This link is {link.length.toLocaleString()} characters long, and some chat and mail apps cut links that long. If it does not open, save the project and send the file.
        </p>
      )}
    </Dialog>
  );
}

interface SharedProjectDialogProps {
  shared: LoadResult;
  onOpen: () => void;
  onSaveAndOpen: () => void;
  onClose: () => void;
  darkMode: boolean;
}

/** Asks before a project from a link replaces the current one. */
export function SharedProjectDialog({ shared: { project, warnings }, onOpen, onSaveAndOpen, onClose, darkMode }: SharedProjectDialogProps) {
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  return (
    <Dialog title="Open shared project?" onClose={onClose} darkMode={darkMode}>
      <p className="font-semibold text-[13.5px] break-words">{project.name}</p>
      <p className="opacity-75 break-words">
        {count(project.parts.length, 'part')}, {count(project.wires.length, 'wire')} · {project.files.map((f) => f.name).join(', ')}
      </p>
      {warnings.map((w) => <p key={w} className="mt-1 opacity-75">{w}</p>)}
      <p className="mt-3">It replaces the project you have open now, and that cannot be undone.</p>
      <div className="flex flex-wrap justify-end gap-2 mt-4">
        <button type="button" onClick={onClose} className={secondary(darkMode)}>Cancel</button>
        <button type="button" onClick={onSaveAndOpen} className={secondary(darkMode)}>Save mine, then open</button>
        <button type="button" onClick={onOpen} className={primary}>Open</button>
      </div>
    </Dialog>
  );
}
