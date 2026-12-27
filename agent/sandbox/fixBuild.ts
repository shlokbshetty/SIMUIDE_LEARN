/** "Fix with Pico": try the simple fixes first, then ask the AI, and prove either by building. */
import type { AgentHost, TurnOptions, TurnResult } from './agentLoop';
import { runTurn } from './agentLoop';
import { describeError, type BuildResult, type CheckStep } from '../toolkit';
import { explainError, quickFix, type SourceFile } from '../toolkit/build';

const MAX_LISTED = 4;

export interface FixHost {
  files: () => SourceFile[];
  /** Build these files, which may not be in the project yet. */
  build: (files: SourceFile[]) => Promise<BuildResult>;
  /** Put these files' contents in the project. */
  write: (files: SourceFile[]) => void;
  /** Put the sketch back as it was before the fix. */
  revert: () => void;
  /** An agent that edits this file of the sketch. */
  agent: (file: string) => AgentHost;
  online: boolean;
}

export interface FixResult {
  status: 'fixed' | 'nothing-to-fix' | 'not-fixed' | 'edited' | 'unavailable';
  text: string;
  hex: string | null;
  error?: TurnResult['error'];
}

const count = (n: number) => `${n} error${n === 1 ? '' : 's'}`;
const sameFiles = (a: SourceFile[], b: SourceFile[]) =>
  a.length === b.length && a.every((f, i) => f.name === b[i].name && f.content === b[i].content);

export async function fixBuild(
  host: FixHost,
  options: Pick<TurnOptions, 'signal' | 'onText'> & { onStep?: (step: CheckStep) => void } = {},
): Promise<FixResult> {
  const { signal, onText, onStep = () => {} } = options;
  const files = host.files();
  const built = await host.build(files);
  signal?.throwIfAborted();
  if (built.unavailable) return { status: 'unavailable', text: `I couldn't build the sketch: ${built.unavailable}`, hex: null };
  if (built.ok) return { status: 'nothing-to-fix', text: 'The sketch builds without errors now.', hex: built.hex };
  onStep({ label: `Build: ${count(built.errors.length)}`, ok: false });

  let hex: string | null = null;
  const quick = await quickFix(files, built.errors, async (tried) => {
    const result = await host.build(tried);
    signal?.throwIfAborted();
    hex = result.hex;
    return result;
  });
  if (!sameFiles(files, host.files())) {
    return { status: 'edited', text: 'You edited the sketch while I was working, so I left it alone. Click Fix with Pico again to use the latest version.', hex: null };
  }
  if (quick) {
    host.write(quick.files);
    onStep({ label: 'Sketch built', ok: true });
    return { status: 'fixed', text: `Fixed. It builds now.\n${quick.fixes.map((f) => `• ${f}`).join('\n')}`, hex };
  }

  const list = built.errors.slice(0, MAX_LISTED).map((e) => `• ${explainError(e)}`).join('\n');
  const more = built.errors.length > MAX_LISTED ? `\n…and ${built.errors.length - MAX_LISTED} more. Fix the first one first: it often causes the rest.` : '';
  if (!host.online) {
    return { status: 'not-fixed', text: `I can't be sure how to fix this without the AI:\n${list}${more}`, hex: null };
  }

  const file = built.errors[0]?.file ?? files[0].name;
  const turn = await runTurn(host.agent(file), {
    question: `The sketch does not compile. Fix every compiler error in ${file} with the smallest change that keeps what the student meant, and say in one or two sentences what was wrong. Use action "write_code" with the complete file.`,
    compilerErrors: built.errors.map(describeError), signal, onText, onStep,
    check: async (step) => {
      const result = await host.build(host.files());
      step({ label: result.ok ? 'Sketch built' : `Build: ${count(result.errors.length)}`, ok: result.ok });
      return result.unavailable
        ? { status: 'unchecked', issues: [], hex: null, run: null, reason: result.unavailable }
        : { status: result.ok ? 'passed' : 'failed', issues: result.errors.map(describeError), hex: result.hex, run: null };
    },
  });
  if (turn.status === 'changed') return { status: 'fixed', text: turn.text, hex: turn.hex };
  if (turn.status === 'edited') return { status: 'edited', text: turn.text, hex: null };
  // Half a fix is harder to understand than the student's own code.
  if (turn.status === 'broken' || turn.status === 'unchecked') host.revert();
  const why = turn.status === 'answered' ? turn.text : 'I couldn\'t get it to build, so your code is as you wrote it.';
  return { status: 'not-fixed', text: `${why}\n${list}${more}`, hex: null, error: turn.error };
}
