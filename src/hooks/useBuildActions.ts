import { useCallback } from 'react';
import { useArduinoStore } from '../store/arduinoStore';
import { useSimulationStore } from '../store/simulationStore';
import { sketchFilesForBuild, useProjectStore } from '../project/projectStore';
import { checkCircuit } from '../sim/engine';

interface BuildUi {
  report: (msg: string) => void;
  showOutput: () => void;
  showProblems: () => void;
  showError: (msg: string) => void;
}

/** Verify, Upload and Simulate. Each reads the sketch files when clicked. */
export function useBuildActions({ report, showOutput, showProblems, showError }: BuildUi) {
  const verify = useCallback(async () => {
    const arduino = useArduinoStore.getState();
    if (arduino.compileStatus === 'running' || arduino.uploadStatus === 'running') return;
    arduino.clearLog();
    showOutput();
    const ok = await arduino.compile(sketchFilesForBuild());
    report(ok ? 'Build succeeded' : 'Build failed: see Output for details');
  }, [report, showOutput]);

  const upload = useCallback(async () => {
    const arduino = useArduinoStore.getState();
    if (arduino.compileStatus === 'running' || arduino.uploadStatus === 'running') return;
    arduino.clearLog();
    showOutput();
    await arduino.upload(sketchFilesForBuild());
  }, [showOutput]);

  const stopSimulation = useCallback(() => {
    if (!useSimulationStore.getState().isRunning) return;
    useSimulationStore.getState().stop();
    report('Simulation stopped');
  }, [report]);

  const simulate = useCallback(async () => {
    const sim = useSimulationStore.getState();
    if (sim.isRunning) { stopSimulation(); return; }
    if (useArduinoStore.getState().compileStatus === 'running') return;

    // Check the wiring first: errors stop here, warnings are listed in Problems.
    const { parts, wires, replaced } = useProjectStore.getState();
    const problems = checkCircuit(parts, wires);
    sim.setProblems(problems);
    const errors = problems.filter((p) => p.level === 'error');
    if (errors.length > 0) {
      showProblems();
      showError(errors[0].message);
      return;
    }

    const arduino = useArduinoStore.getState();
    arduino.clearLog();
    showOutput();
    report('Compiling sketch for simulation…');
    const ok = await arduino.compile(sketchFilesForBuild());
    // Compiling takes a while, and this program isn't for a circuit opened in the meantime.
    if (useProjectStore.getState().replaced !== replaced) {
      report('Another circuit was opened, so the simulation was not started');
      return;
    }
    const hex = useArduinoStore.getState().lastCompiledHex;
    if (!ok || !hex) {
      showError(ok ? 'The compiler returned no program to run' : 'The sketch did not build: see Output');
      return;
    }
    sim.start(hex);
    arduino.addLog('▶ Simulation started (ATmega328P @ 16 MHz)', 'success');
    if (problems.length > 0) arduino.addLog(`⚠ ${problems.length} circuit note(s): see Problems`, 'warning');
    report('● Simulation running');
  }, [report, showOutput, showProblems, showError, stopSimulation]);

  const checkWiring = useCallback(() => {
    const { parts, wires } = useProjectStore.getState();
    const problems = checkCircuit(parts, wires);
    useSimulationStore.getState().setProblems(problems);
    showProblems();
    report(problems.length === 0 ? 'No wiring problems found' : `${problems.length} circuit note${problems.length === 1 ? '' : 's'}: see Problems`);
  }, [report, showProblems]);

  return { verify, upload, simulate, stopSimulation, checkWiring };
}
