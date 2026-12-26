import { useState, useRef, useEffect } from 'react';
import { Monitor, Code2 } from 'lucide-react';

type ActiveView = 'simulation' | 'code-editor';

interface MenuBarProps {
  projectName: string;
  darkMode?: boolean;
  activeView?: ActiveView;
  onViewChange?: (view: ActiveView) => void;
  onMenuAction?: (action: string) => void;
}

type MenuItem =
  | { label: string; shortcut?: string; checked?: boolean }
  | { type: 'separator' };

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const menuData: MenuGroup[] = [
  {
    label: 'File',
    items: [
      { label: 'New Project', shortcut: 'Ctrl+N' },
      { label: 'Open...', shortcut: 'Ctrl+O' },
      { type: 'separator' },
      { label: 'Save', shortcut: 'Ctrl+S' },
      { label: 'Save As...', shortcut: 'Ctrl+Shift+S' },
      { label: 'Save to Cloud...' },
      { label: 'Open from Cloud...' },
      { type: 'separator' },
      { label: 'Export Project as ZIP...' },
      { label: 'Export Circuit (SVG)...' },
      { type: 'separator' },
      { label: 'Print...', shortcut: 'Ctrl+P' },
      { type: 'separator' },
      { label: 'Close Project', shortcut: 'Ctrl+W' },
    ],
  },
  {
    label: 'Edit',
    items: [
      { label: 'Undo', shortcut: 'Ctrl+Z' },
      { label: 'Redo', shortcut: 'Ctrl+Y' },
      { type: 'separator' },
      { label: 'Cut', shortcut: 'Ctrl+X' },
      { label: 'Copy', shortcut: 'Ctrl+C' },
      { label: 'Paste', shortcut: 'Ctrl+V' },
      { label: 'Delete', shortcut: 'Del' },
      { label: 'Rotate 90°', shortcut: 'R' },
      { type: 'separator' },
      { label: 'Select All', shortcut: 'Ctrl+A' },
      { type: 'separator' },
      { label: 'Find Component...', shortcut: 'Ctrl+F' },
    ],
  },
  {
    label: 'View',
    items: [
      { label: 'Zoom In', shortcut: 'Ctrl++' },
      { label: 'Zoom Out', shortcut: 'Ctrl+-' },
      { label: 'Fit to Window', shortcut: 'Ctrl+Shift+H' },
      { type: 'separator' },
      { label: 'Show Grid', shortcut: 'Ctrl+G', checked: true },
      { label: 'Snap to Grid' },
      { label: 'Show Rulers' },
      { type: 'separator' },
      { label: 'Component Panel' },
      { label: 'Serial Monitor', shortcut: 'Ctrl+Shift+M' },
    ],
  },
  {
    label: 'Place',
    items: [
      { label: 'Wire', shortcut: 'W' },
      { label: 'Net Label', shortcut: 'L' },
      { label: 'Power Port', shortcut: 'P' },
      { type: 'separator' },
      { label: 'Junction', shortcut: 'J' },
      { label: 'No-Connect Flag', shortcut: 'Q' },
      { type: 'separator' },
      { label: 'New Component...' },
    ],
  },
  {
    label: 'Simulate',
    items: [
      { label: 'Run Simulation', shortcut: 'F5' },
      { label: 'Stop Simulation', shortcut: 'F6' },
      { type: 'separator' },
      { label: 'Oscilloscope View' },
      { label: 'Serial Plotter' },
      { type: 'separator' },
      { label: 'Simulation Settings...' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { label: 'Verify / Compile', shortcut: 'Ctrl+R' },
      { label: 'Upload to Board', shortcut: 'Ctrl+U' },
      { type: 'separator' },
      { label: 'Generate BOM...' },
      { label: 'Design Rule Check...' },
      { type: 'separator' },
      { label: 'Board Manager...' },
      { label: 'Library Manager...' },
      { type: 'separator' },
      { label: 'Preferences', shortcut: 'Ctrl+,' },
    ],
  },
  {
    label: 'Help',
    items: [
      { label: 'Documentation' },
      { label: 'Getting Started Tutorial' },
      { label: 'Example Projects' },
      { type: 'separator' },
      { label: 'Check for Updates...' },
      { type: 'separator' },
      { label: 'About Circuit Designer' },
    ],
  },
];

export function MenuBar({ projectName, darkMode = false, activeView = 'simulation', onViewChange, onMenuAction }: MenuBarProps) {
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const dm = darkMode;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleItemClick = (label: string) => {
    setOpenMenu(null);
    onMenuAction?.(label);
  };

  return (
    <div
      ref={barRef}
      className={`flex items-center h-[34px] border-b px-2 shrink-0 z-50 ${
        dm
          ? 'bg-[#1f232a] border-white/10'
          : 'bg-[#fcfcfa] border-[#e1e3e2]'
      }`}
      style={{ fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Menu items (left) */}
      {menuData.map((menu, idx) => (
        <div key={menu.label} className="relative">
          <button
            className={`px-2.5 h-[26px] text-[12px] font-medium rounded-md transition-colors duration-100 ${
              openMenu === idx
                ? 'bg-[#191e25] text-white'
                : dm
                  ? 'text-[#cbd5e1] hover:bg-white/10'
                  : 'text-[#475569] hover:bg-[#eef0ef] hover:text-[#191e25]'
            }`}
            onClick={() => setOpenMenu(openMenu === idx ? null : idx)}
            onMouseEnter={() => openMenu !== null && setOpenMenu(idx)}
          >
            {menu.label}
          </button>
          {openMenu === idx && (
            <div className={`absolute top-full left-0 z-50 min-w-[220px] py-1 rounded-lg shadow-xl ${
              dm
                ? 'bg-[#252a32] border border-white/10'
                : 'bg-white border border-[#e1e3e2]'
            }`}
              style={{ boxShadow: '0 8px 24px rgba(25,30,37,0.12)' }}
            >
              {menu.items.map((item, iidx) =>
                'type' in item && item.type === 'separator' ? (
                  <hr key={iidx} className={`my-1 mx-2 ${dm ? 'border-white/10' : 'border-[#e1e3e2]'}`} />
                ) : (
                  <div
                    key={iidx}
                    className={`flex items-center justify-between px-3 py-[5px] text-[12px] cursor-pointer group mx-1 rounded-md transition-colors duration-75 ${
                      dm
                        ? 'text-[#e2e8f0] hover:bg-[#c84b14] hover:text-white'
                        : 'text-[#191e25] hover:bg-[#fff1ea] hover:text-[#c84b14]'
                    }`}
                    onClick={() => handleItemClick('label' in item ? item.label : '')}
                  >
                    <span className="flex items-center gap-2">
                      {'checked' in item && item.checked && (
                        <span className="text-[10px]">&#10003;</span>
                      )}
                      {'label' in item ? item.label : ''}
                    </span>
                    {'shortcut' in item && item.shortcut && (
                      <span className={`ml-8 text-[11px] font-mono ${
                        dm ? 'text-[#94a3b8]' : 'text-[#64748b]'
                      }`}>
                        {item.shortcut}
                      </span>
                    )}
                  </div>
                )
              )}
            </div>
          )}
        </div>
      ))}

      {/* Centered Simulation / Code Editor segmented toggle (Codex style) */}
      <div className="flex-1 flex items-center justify-center">
        <div className={`flex items-center p-[2px] rounded-lg border ${
          dm ? 'bg-[#181b20] border-white/10' : 'bg-[#eceeed] border-[#e1e3e2]'
        }`}>
          <button
            className={`flex items-center gap-1.5 px-3 h-[24px] rounded-md text-[11.5px] font-semibold transition-all duration-150 ${
              activeView === 'simulation'
                ? dm
                  ? 'bg-[#2a303a] text-white shadow-sm'
                  : 'bg-white text-[#191e25] shadow-sm'
                : dm
                  ? 'text-[#94a3b8] hover:text-white'
                  : 'text-[#64748b] hover:text-[#191e25]'
            }`}
            onClick={() => onViewChange?.('simulation')}
          >
            <Monitor size={12} />
            Simulation
          </button>
          <button
            className={`flex items-center gap-1.5 px-3 h-[24px] rounded-md text-[11.5px] font-semibold transition-all duration-150 ${
              activeView === 'code-editor'
                ? dm
                  ? 'bg-[#2a303a] text-white shadow-sm'
                  : 'bg-white text-[#191e25] shadow-sm'
                : dm
                  ? 'text-[#94a3b8] hover:text-white'
                  : 'text-[#64748b] hover:text-[#191e25]'
            }`}
            onClick={() => onViewChange?.('code-editor')}
          >
            <Code2 size={12} />
            Code Editor
          </button>
        </div>
      </div>

      <div className={`mr-2 text-[11.5px] font-mono truncate max-w-[160px] ${dm ? 'text-[#94a3b8]' : 'text-[#64748b]'}`} title={projectName}>
        {projectName}
      </div>
    </div>
  );
}
