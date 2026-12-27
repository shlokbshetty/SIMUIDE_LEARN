import { describe, expect, it } from 'vitest';
import { classifyVendorChunk } from './viteChunks';

describe('classifyVendorChunk', () => {
  it('maps heavy vendor packages to dedicated chunks', () => {
    expect(classifyVendorChunk('\0vite/preload-helper.js')).toBe('preload-helper');
    expect(classifyVendorChunk('/app/node_modules/monaco-editor/esm/vs/editor/editor.api.js')).toBe('vendor-monaco');
    expect(classifyVendorChunk('C:\\repo\\node_modules\\@monaco-editor\\react\\dist\\index.js')).toBe('vendor-monaco');
    expect(classifyVendorChunk('/app/node_modules/@wokwi/elements/dist/esm/led-element.js')).toBe('vendor-wokwi');
    expect(classifyVendorChunk('/app/node_modules/lit/index.js')).toBe('vendor-wokwi');
    expect(classifyVendorChunk('/app/node_modules/avr8js/dist/esm/index.js')).toBe('vendor-avr');
    expect(classifyVendorChunk('/app/node_modules/jszip/dist/jszip.min.js')).toBe('vendor-jszip');
    expect(classifyVendorChunk('/app/node_modules/lucide-react/dist/esm/lucide-react.js')).toBe('vendor-icons');
    expect(classifyVendorChunk('/app/node_modules/react-dom/client.js')).toBe('vendor-react');
    expect(classifyVendorChunk('/app/node_modules/zustand/esm/index.js')).toBe('vendor-react');
  });

  it('leaves application source modules ungrouped', () => {
    expect(classifyVendorChunk('/app/src/App.tsx')).toBeUndefined();
    expect(classifyVendorChunk('/app/src/features/canvas/CircuitCanvas.tsx')).toBeUndefined();
  });
});
