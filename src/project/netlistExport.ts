import type { Part, Project } from './types';
import { Netlist } from '../sim/netlist';
import { isSupportedPart, ledColor, numberAttr, parseFarads, parseOhms } from '../sim/parts';

const cleanRef = (label: string, fallback: string) => label.replace(/[^A-Za-z0-9_]/g, '_') || fallback;

/** SPICE only knows ASCII prefixes, so µ is written as u. */
function spiceFarads(farads: number): string {
  const [prefix, size] = farads >= 1e-6 ? ['u', 1e-6] : farads >= 1e-9 ? ['n', 1e-9] : ['p', 1e-12];
  return `${Number((farads / (size as number)).toPrecision(6))}${prefix}`;
}

function findGroundNets(parts: Part[], netlist: Netlist): Set<number> {
  const gndNets = new Set<number>();
  for (const part of parts) {
    const candidates = part.type === 'arduino-uno'
      ? ['GND.1', 'GND.2', 'GND.3']
      : part.type === 'battery'
        ? ['-']
        : ['GND', 'VSS'];
    for (const pin of candidates) {
      const n = netlist.net(part.id, pin);
      if (n >= 0) gndNets.add(n);
    }
  }
  return gndNets;
}

/**
 * Export a SimuIDE project circuit as a SPICE-compatible `.cir` netlist using
 * node `0` for ground and `N1..Nk` for signal nets.
 */
export function exportSpiceNetlist(project: Pick<Project, 'name' | 'parts' | 'wires'>): string {
  const supported = project.parts.filter((p) => isSupportedPart(p.type));
  const netlist = new Netlist(supported, project.wires);
  const gndNets = findGroundNets(supported, netlist);

  const nodeNames = new Map<number, string>();
  let nextNode = 1;
  const nodeOf = (partId: string, pin: string): string => {
    const net = netlist.net(partId, pin);
    if (net < 0) return `NC_${cleanRef(partId, 'P')}_${cleanRef(pin, 'PIN')}`;
    if (gndNets.has(net)) return '0';
    let name = nodeNames.get(net);
    if (!name) {
      name = `N${nextNode++}`;
      nodeNames.set(net, name);
    }
    return name;
  };

  const lines: string[] = [
    `* SimuIDE SPICE Netlist — ${project.name || 'Untitled Project'}`,
    `* Parts: ${project.parts.length}, Wires: ${project.wires.length}`,
    '',
  ];

  project.parts.forEach((part, idx) => {
    const ref = cleanRef(part.label, `U${idx + 1}`);
    if (part.type.startsWith('breadboard')) return;

    if (part.type === 'resistor') {
      const ohms = parseOhms(part.attrs.value, 220);
      lines.push(`R_${ref} ${nodeOf(part.id, '1')} ${nodeOf(part.id, '2')} ${ohms}`);
    } else if (part.type === 'capacitor') {
      const val = spiceFarads(parseFarads(part.attrs.value, 1e-7));
      lines.push(`C_${ref} ${nodeOf(part.id, '1')} ${nodeOf(part.id, '2')} ${val}`);
    } else if (part.type === 'battery') {
      const volts = numberAttr(part, 'voltage', 9);
      lines.push(`V_${ref} ${nodeOf(part.id, '+')} ${nodeOf(part.id, '-')} DC ${volts}`);
    } else if (part.type === 'led' || part.type.startsWith('led-') && part.type !== 'led-bar-graph') {
      const model = `D_LED_${ledColor(part).toUpperCase()}`;
      lines.push(`D_${ref} ${nodeOf(part.id, 'A')} ${nodeOf(part.id, 'C')} ${model}`);
    } else if (part.type === 'arduino-uno') {
      lines.push(`V_${ref}_5V ${nodeOf(part.id, '5V')} ${nodeOf(part.id, 'GND.1')} DC 5`);
      lines.push(`V_${ref}_3V3 ${nodeOf(part.id, '3.3V')} ${nodeOf(part.id, 'GND.1')} DC 3.3`);
      lines.push(`* MCU ${ref}: ${part.type}`);
    } else {
      const pins = project.wires
        .flatMap((w) => [
          w.from.partId === part.id ? w.from.pin : null,
          w.to.partId === part.id ? w.to.pin : null,
        ])
        .filter((pin): pin is string => pin !== null);
      const uniquePins = [...new Set(pins)];
      const nodes = uniquePins.length ? uniquePins.map((pin) => nodeOf(part.id, pin)).join(' ') : 'NC';
      lines.push(`X_${ref} ${nodes} ${cleanRef(part.type, 'PART').toUpperCase()}`);
    }
  });

  if (project.wires.length > 0) {
    const labelOf = (id: string) => project.parts.find((p) => p.id === id)?.label ?? id;
    lines.push('', '* Pin Connections');
    for (const w of project.wires) {
      lines.push(`* ${labelOf(w.from.partId)}.${w.from.pin} <-> ${labelOf(w.to.partId)}.${w.to.pin}`);
    }
  }

  lines.push('', '.end');
  return lines.join('\n') + '\n';
}
