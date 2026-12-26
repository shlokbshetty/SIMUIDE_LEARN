import { Code2, PanelRightClose, Send, Sparkles } from 'lucide-react';

interface AIPanelProps {
  onBuild?: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  darkMode?: boolean;
}

/**
 * The AI assistant is switched off while the simulator underneath it is
 * rebuilt. The panel keeps its place and look so it can be turned back on.
 */
export function AIPanel({ onBuild, collapsed, onToggleCollapse, darkMode }: AIPanelProps) {
  const dm = darkMode;

  if (collapsed) {
    return (
      <div className={`shrink-0 flex flex-col items-center border-l w-[44px] transition-all duration-300 ${dm ? 'bg-[#0f0f10] border-[#222]' : 'bg-[#f8f9fa] border-[#e0e0e0]'}`}>
        <button
          onClick={onToggleCollapse}
          className={`mt-4 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 group relative ${dm ? 'hover:bg-[#222]' : 'hover:bg-[#eee]'}`}
          title="Open AI assistant"
        >
          <Sparkles size={20} className="text-blue-500 opacity-60 group-hover:scale-110 transition-transform" />
        </button>
        <div className="flex-1 flex items-center justify-center pt-4">
          <p className={`text-[10px] font-bold tracking-[0.2em] whitespace-nowrap ${dm ? 'text-[#333]' : 'text-[#ccc]'}`} style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
            AI ASSISTANT
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-[320px] shrink-0 flex flex-col overflow-hidden shadow-2xl transition-all duration-300 ${dm ? 'bg-[#0f0f10] border-l border-[#222]' : 'bg-[#ffffff] border-l border-[#e5e7eb]'}`}
      style={{ fontFamily: 'Outfit, Inter, system-ui, sans-serif' }}
    >
      <div className={`flex items-center justify-between h-[56px] px-4 shrink-0 border-b ${dm ? 'border-[#222]' : 'border-[#f1f1f1]'}`}>
        <div className="flex items-center gap-2.5">
          <Sparkles size={20} className="text-blue-500 opacity-60" />
          <div className="flex flex-col">
            <span className={`text-[13px] font-bold tracking-tight ${dm ? 'text-white' : 'text-[#1a1a1b]'}`}>AI assistant</span>
            <span className={`text-[9px] font-medium uppercase tracking-widest ${dm ? 'text-[#666]' : 'text-[#999]'}`}>Off</span>
          </div>
        </div>
        <button
          className={`p-2 rounded-lg transition-all duration-200 ${dm ? 'hover:bg-[#222] text-[#888] hover:text-white' : 'hover:bg-[#f3f4f6] text-[#666] hover:text-[#111]'}`}
          onClick={onToggleCollapse}
          title="Collapse"
        >
          <PanelRightClose size={16} />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-6">
        <p className={`text-[13px] leading-[1.6] text-center ${dm ? 'text-[#9ca3af]' : 'text-[#4b5563]'}`}>
          The AI assistant is off while the simulator is rebuilt.
        </p>
      </div>

      <div className={`p-4 mt-auto border-t space-y-4 ${dm ? 'border-[#222] bg-[#0f0f10]' : 'border-gray-100 bg-white'}`}>
        <div className={`relative p-1 rounded-2xl opacity-60 ${dm ? 'bg-[#1a1a1c] ring-1 ring-white/5' : 'bg-gray-50 ring-1 ring-black/[0.05]'}`}>
          <textarea
            rows={1}
            disabled
            aria-disabled="true"
            className={`w-full bg-transparent px-4 pt-3 pb-12 outline-none text-[13px] leading-relaxed resize-none cursor-not-allowed ${dm ? 'placeholder-gray-600' : 'placeholder-gray-400'}`}
            placeholder="The AI assistant is off"
            style={{ minHeight: '44px' }}
          />
          <button disabled className={`absolute bottom-3 right-3 p-2.5 rounded-xl ${dm ? 'bg-[#222] text-[#444]' : 'bg-gray-200 text-gray-400'}`}>
            <Send size={16} />
          </button>
        </div>
        <div className="flex gap-2 pb-2">
          <button
            onClick={onBuild}
            className={`flex-1 h-[38px] flex items-center justify-center gap-2 rounded-xl text-[12px] font-bold transition-all duration-300 ${dm ? 'bg-[#161618] border border-white/5 text-gray-400 hover:text-white hover:bg-[#222]' : 'bg-white border border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-100 shadow-sm hover:shadow-md'}`}
          >
            <Code2 size={14} />
            Build Project
          </button>
        </div>
      </div>
    </div>
  );
}
