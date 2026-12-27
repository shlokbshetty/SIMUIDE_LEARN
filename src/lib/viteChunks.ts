/**
 * Classify `node_modules` imports into stable vendor chunks so the initial
 * circuit view stays small and heavy libraries (Monaco, Wokwi, avr8js) cache
 * independently across deploys.
 */
export function classifyVendorChunk(id: string): string | undefined {
  const normalized = id.replace(/\\/g, '/');
  // Rollup otherwise puts the shared import helper in Monaco, eagerly loading
  // the code editor even when the student only opens the circuit view.
  if (normalized.includes('vite/preload-helper')) return 'preload-helper';
  if (!normalized.includes('/node_modules/')) return undefined;
  if (normalized.includes('/monaco-editor/') || normalized.includes('/@monaco-editor/')) {
    return 'vendor-monaco';
  }
  if (normalized.includes('/@wokwi/elements/') || normalized.includes('/lit/') || normalized.includes('/@lit/')) {
    return 'vendor-wokwi';
  }
  if (normalized.includes('/avr8js/')) return 'vendor-avr';
  if (normalized.includes('/firebase/') || normalized.includes('/@firebase/')) return 'vendor-firebase';
  if (normalized.includes('/jszip/')) return 'vendor-jszip';
  if (normalized.includes('/lucide-react/')) return 'vendor-icons';
  if (
    normalized.includes('/react/') ||
    normalized.includes('/react-dom/') ||
    normalized.includes('/scheduler/') ||
    normalized.includes('/zustand/')
  ) {
    return 'vendor-react';
  }
  return undefined;
}
