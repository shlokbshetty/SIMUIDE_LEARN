import { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, ChevronRight, Menu } from 'lucide-react';
import { ALIGN_ACTIONS, DISTRIBUTE_ACTIONS } from '../canvas/arrange';

interface MenuBarProps {
  projectName: string;
  onMenuAction?: (action: string) => void;
  /** On/off menu items by label, and whether each is on. */
  checkedItems?: Record<string, boolean>;
  /** Hide cloud save actions when the backend disables `/api/circuits`. */
  cloudSaveEnabled?: boolean;
}

export type MenuItem =
  | { label: string; shortcut?: string }
  | { type: 'separator' };

export interface MenuGroup {
  label: string;
  items: MenuItem[];
}

export const CLOUD_MENU_LABELS = new Set(['Save to Cloud...', 'Open from Cloud...', 'Share Cloud Link...']);

export function filterMenuGroups(groups: MenuGroup[], cloudSaveEnabled: boolean): MenuGroup[] {
  if (cloudSaveEnabled) return groups;
  return groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => 'type' in item || !CLOUD_MENU_LABELS.has(item.label)),
  }));
}

/** Only list actions that useMenuActions handles. */
export const menuData: MenuGroup[] = [
  {
    label: 'File',
    items: [
      { label: 'New Project', shortcut: 'Ctrl+N' },
      { label: 'Open...', shortcut: 'Ctrl+O' },
      { label: 'Import from Wokwi...' },
      { type: 'separator' },
      { label: 'Save', shortcut: 'Ctrl+S' },
      { label: 'Save As...', shortcut: 'Ctrl+Shift+S' },
      { label: 'Copy Share Link' },
      { label: 'Save to Cloud...' },
      { label: 'Open from Cloud...' },
      { label: 'Share Cloud Link...' },
      { type: 'separator' },
      { label: 'Export Project as ZIP...' },
      { label: 'Export Circuit (SVG)...' },
      { label: 'Export Netlist (.cir)...' },
      { label: 'Export Wokwi diagram.json...' },
      { type: 'separator' },
      { label: 'Close Project' },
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
      { label: 'Duplicate', shortcut: 'Ctrl+D' },
      { label: 'Delete', shortcut: 'Del' },
      { label: 'Rotate 90°', shortcut: 'R' },
      { type: 'separator' },
      { label: 'Select All', shortcut: 'Ctrl+A' },
      { type: 'separator' },
      ...Object.keys(ALIGN_ACTIONS).map((label) => ({ label })),
      ...Object.keys(DISTRIBUTE_ACTIONS).map((label) => ({ label })),
      { type: 'separator' },
      { label: 'Find Component...', shortcut: 'Ctrl+F' },
      { type: 'separator' },
      { label: 'Clear Canvas' },
    ],
  },
  {
    label: 'View',
    items: [
      { label: 'Zoom In', shortcut: 'Ctrl++' },
      { label: 'Zoom Out', shortcut: 'Ctrl+-' },
      { label: 'Fit to Window', shortcut: 'Ctrl+Shift+H' },
      { type: 'separator' },
      { label: 'Show Grid', shortcut: 'Ctrl+G' },
      { label: 'Snap to Grid' },
      { type: 'separator' },
      { label: 'Component Panel' },
      { label: 'Serial Monitor', shortcut: 'Ctrl+Shift+M' },
    ],
  },
  {
    label: 'Place',
    items: [
      { label: 'Wire', shortcut: 'W' },
    ],
  },
  {
    label: 'Simulate',
    items: [
      { label: 'Run Simulation', shortcut: 'F5' },
      { label: 'Stop Simulation', shortcut: 'F6' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { label: 'Verify / Compile', shortcut: 'Ctrl+R' },
      { label: 'Upload to Board', shortcut: 'Ctrl+U' },
      { label: 'Format Code', shortcut: 'Shift+Alt+F' },
      { type: 'separator' },
      { label: 'Generate BOM...' },
      { label: 'Check Circuit' },
      { type: 'separator' },
      { label: 'Preferences', shortcut: 'Ctrl+,' },
    ],
  },
  {
    label: 'Help',
    items: [
      { label: 'Example Sketches...' },
      { type: 'separator' },
      { label: 'About SimuIDE' },
    ],
  },
];

export function MenuBar({ projectName, onMenuAction, checkedItems = {}, cloudSaveEnabled = false }: MenuBarProps) {
  const visibleGroups = filterMenuGroups(menuData, cloudSaveEnabled);
  const [group, setGroup] = useState<MenuGroup | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!group) return;
    const outside = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setGroup(null);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [group]);

  return (
    <div className="project-menu" ref={bar}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setGroup(null); }}
      onKeyDown={e => { if (e.key === 'Escape') { setGroup(null); trigger.current?.focus(); } }}>
      <button ref={trigger} className="studio-tool" title="Project menu" aria-expanded={!!group}
        onClick={() => setGroup(group ? null : visibleGroups[0])}>
        <Menu /><span>{projectName}</span><ChevronDown />
      </button>
      {group && (
        <div className="project-dropdown">
          <div>
            {visibleGroups.map(menu => (
              <button key={menu.label} aria-pressed={group === menu} onClick={() => setGroup(menu)}>
                {menu.label}<ChevronRight size={13} />
              </button>
            ))}
          </div>
          <div>
            {group.items.map((item, i) => 'type' in item ? <hr key={i} /> : (
              <button key={item.label} onClick={() => {
                // This button goes away with the menu, and a dialog returns focus to whatever had it.
                trigger.current?.focus();
                setGroup(null);
                onMenuAction?.(item.label);
              }}>
                {item.label}
                {checkedItems[item.label] && <Check size={15} />}
                {item.shortcut && <kbd>{item.shortcut}</kbd>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
