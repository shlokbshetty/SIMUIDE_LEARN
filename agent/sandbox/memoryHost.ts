/** The agent's host without the app: a project in memory, for the evals and tests. */
import type { Part, Wire } from '@/project/types';
import { checkCircuit } from '@/sim/engine';
import type { BuildResult } from '../toolkit';
import { applyAiCircuit, describeSupportedParts } from '../toolkit/circuit';
import type { AgentHost } from './agentLoop';

export interface MemoryProject {
  parts: Part[];
  wires: Wire[];
  /** Replaced, never changed in place, as the real project store does. */
  files: { code: string };
}

export function memoryHost({ circuit = { parts: [], wires: [] }, code = '', build, ask }: {
  circuit?: { parts: Part[]; wires: Wire[] };
  code?: string;
  build: (code: string) => BuildResult | Promise<BuildResult>;
  ask: AgentHost['ask'];
}): { host: AgentHost; project: MemoryProject } {
  const project: MemoryProject = { ...circuit, files: { code } };
  const host: AgentHost = {
    tools: {
      circuit: () => ({ parts: project.parts, wires: project.wires }),
      build: async () => build(project.files.code),
      live: () => null,
      serial: () => '',
    },
    revision: () => ({ ...project }),
    describe: () => ({
      lessonId: 'sandbox', lessonTitle: 'Free Sandbox',
      parts: project.parts, wires: project.wires, supportedParts: describeSupportedParts(),
      wiringSummary: checkCircuit(project.parts, project.wires).map(({ level, message }) => ({ level, message })),
      code: project.files.code, codeFile: 'sketch.ino', live: { running: false },
    }),
    apply: (change) => {
      let notes: string[] = [];
      if (change.circuit) {
        const next = applyAiCircuit(project, change.circuit);
        Object.assign(project, { parts: next.parts, wires: next.wires });
        notes = next.warnings;
      }
      if (change.code) project.files = { code: change.code };
      return notes;
    },
    ask,
  };
  return { host, project };
}
