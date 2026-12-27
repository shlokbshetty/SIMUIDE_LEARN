import {
  AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalDistributeCenter,
  AlignStartHorizontal, AlignStartVertical, AlignVerticalDistributeCenter, CopyPlus, Trash2, type LucideIcon,
} from 'lucide-react';
import { DISTRIBUTE_ACTIONS } from './arrange';

/** Menu actions by group, with their icons. */
const GROUPS: { action: string; hint?: string; Icon: LucideIcon }[][] = [
  [
    { action: 'Align Left', Icon: AlignStartVertical },
    { action: 'Align Center', Icon: AlignCenterVertical },
    { action: 'Align Right', Icon: AlignEndVertical },
    { action: 'Align Top', Icon: AlignStartHorizontal },
    { action: 'Align Middle', Icon: AlignCenterHorizontal },
    { action: 'Align Bottom', Icon: AlignEndHorizontal },
  ],
  [
    { action: 'Distribute Horizontally', Icon: AlignHorizontalDistributeCenter },
    { action: 'Distribute Vertically', Icon: AlignVerticalDistributeCenter },
  ],
  [
    { action: 'Duplicate', hint: 'Ctrl+D', Icon: CopyPlus },
    { action: 'Delete', hint: 'Del', Icon: Trash2 },
  ],
];

interface SelectionBarProps {
  count: number;
  darkMode: boolean;
  /** Runs a menu action by its label. */
  onAction: (action: string) => void;
}

/** Actions for several selected parts, floating over the bottom of the canvas. */
export function SelectionBar({ count, darkMode: dm, onAction }: SelectionBarProps) {
  return (
    <div className="absolute bottom-5 inset-x-3 z-20 flex justify-center pointer-events-none">
      <div
        role="toolbar"
        aria-label="Selected parts"
        className={`pointer-events-auto flex flex-wrap items-center justify-center gap-y-1 rounded-xl border px-2 py-1 shadow-lg ${
          dm ? 'bg-[#1f232a] border-white/15 text-[#e2e8f0]' : 'bg-white border-[#d0d5d3] text-[#191e25]'
        }`}
      >
        <span className="px-2 text-[11.5px] font-medium whitespace-nowrap">{count} selected</span>
        {GROUPS.map((group) => (
          <div key={group[0].action} className={`flex items-center border-l px-1 ${dm ? 'border-white/15' : 'border-[#e1e3e2]'}`}>
            {group.map(({ action, hint, Icon }) => {
              const tooFew = action in DISTRIBUTE_ACTIONS && count < 3;
              return (
                <button
                  key={action}
                  type="button"
                  aria-label={action}
                  title={tooFew ? `${action} (select 3 or more parts)` : hint ? `${action} (${hint})` : action}
                  disabled={tooFew}
                  onClick={() => onAction(action)}
                  className={`flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-35 ${
                    dm ? 'enabled:hover:bg-white/10' : 'enabled:hover:bg-[#f0f2f1]'
                  }`}
                >
                  <Icon size={16} />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
