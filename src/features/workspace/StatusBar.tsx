import { useEffect, useState } from 'react';
import { Layers, MapPin, TriangleAlert, Zap, ZoomIn } from 'lucide-react';
import { useSimulationStore } from '../../store/simulationStore';
import { readPower } from './powerBudget';

const POWER_REFRESH_MS = 250;
const POWER_HELP = "Current your circuit draws from the board, out of the 500 mA a USB port supplies. The Uno's own draw, about 50 mA, is extra.";

/** Live supply current while the simulation runs. */
function PowerReadout({ darkMode: dm }: { darkMode: boolean }) {
  const running = useSimulationStore((s) => s.isRunning);
  // Changes only when a fault comes or goes, so alerts show without waiting for the next refresh.
  const faultKeys = useSimulationStore((s) => s.view.faults.map((f) => f.key).join());
  const [, refresh] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => refresh((n) => n + 1), POWER_REFRESH_MS);
    return () => clearInterval(timer);
  }, [running, faultKeys]);
  if (!running) return null;

  const { power, faults } = useSimulationStore.getState().view;
  const { board, battery, level, alert } = readPower(power, faults);
  const color = level === 'error'
    ? dm ? 'text-[#f87171]' : 'text-[#b91c1c]'
    : level === 'warning'
      ? dm ? 'text-[#fbbf24]' : 'text-[#b45309]'
      : dm ? 'text-[#e2e8f0]' : 'text-[#191e25]';
  const Icon = alert ? TriangleAlert : Zap;
  return (
    <div title={POWER_HELP} className={`flex items-center gap-1 px-2.5 border-r ${dm ? 'border-white/10' : 'border-[#e1e3e2]'} shrink-0`}>
      <Icon size={11} className={alert ? color : 'text-[#64748b]'} />
      <span>5V</span>
      <span className={`font-mono ${color}`}>{board}</span>
      {battery && <><span className="ml-1.5">Battery</span><span className={`font-mono ${color}`}>{battery}</span></>}
      <span role="status" className={`font-medium ${color}`}>{alert}</span>
    </div>
  );
}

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
        <span role="status" className={`text-[11px] truncate font-medium ${dm ? 'text-[#e2e8f0]' : 'text-[#191e25]'}`}>{statusMessage}</span>
      </div>

      <PowerReadout darkMode={dm} />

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
