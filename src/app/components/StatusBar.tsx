import { Layers, MapPin, ZoomIn } from 'lucide-react';

interface StatusBarProps {
  statusMessage: string;
  zoom: number;
  coordinates: { x: number; y: number };
  componentCount: number;
  darkMode?: boolean;
}

export function StatusBar({ statusMessage, zoom, coordinates, componentCount, darkMode = false }: StatusBarProps) {
  const dm = darkMode;
  return (
    <div
      className={`flex items-center h-[26px] px-2 shrink-0 gap-0 text-[11px] select-none overflow-hidden border-t ${
        dm
          ? 'bg-[#1f232a] border-white/10 text-[#94a3b8]'
          : 'bg-[#fcfcfa] border-[#e1e3e2] text-[#64748b]'
      }`}
      style={{ fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Status indicator dot + message */}
      <div className={`flex items-center gap-1.5 px-2.5 border-r ${dm ? 'border-white/10' : 'border-[#e1e3e2]'} min-w-0`}>
        <div className="w-2 h-2 rounded-full bg-[#15803d] shrink-0" />
        <span className={`text-[11px] truncate font-medium ${dm ? 'text-[#e2e8f0]' : 'text-[#191e25]'}`}>{statusMessage}</span>
      </div>

      {/* Component count */}
      <div className={`flex items-center gap-1 px-2.5 border-r ${dm ? 'border-white/10' : 'border-[#e1e3e2]'} shrink-0`}>
        <Layers size={11} className="text-[#64748b]" />
        <span className={dm ? 'text-[#e2e8f0]' : 'text-[#191e25]'}>{componentCount}</span>
        <span>components</span>
      </div>

      {/* Coordinates */}
      <div className={`flex items-center gap-1 px-2.5 border-r ${dm ? 'border-white/10' : 'border-[#e1e3e2]'} shrink-0`}>
        <MapPin size={11} className="text-[#64748b]" />
        <span className={`font-mono ${dm ? 'text-[#e2e8f0]' : 'text-[#191e25]'}`}>
          {coordinates.x.toString().padStart(4, ' ')}, {coordinates.y.toString().padStart(4, ' ')} px
        </span>
      </div>

      {/* Zoom */}
      <div className="flex items-center gap-1 px-2.5 shrink-0">
        <ZoomIn size={11} className="text-[#64748b]" />
        <span className={`font-mono ${dm ? 'text-[#e2e8f0]' : 'text-[#191e25]'}`}>{zoom}%</span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Grid info */}
      <div className={`flex items-center gap-1 px-2.5 border-l ${dm ? 'border-white/10' : 'border-[#e1e3e2]'} shrink-0 hidden md:flex font-mono`}>
        <span>Grid: 20px</span>
      </div>
    </div>
  );
}
