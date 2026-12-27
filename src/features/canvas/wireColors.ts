/** The colours offered for wires. Keys match Wokwi and the resistor colour code. */
export const WIRE_COLORS = [
  { name: 'Red', value: '#ff0000', key: '2' },
  { name: 'Black', value: '#000000', key: '0' },
  { name: 'Green', value: '#1b9e1b', key: '5' },
  { name: 'Blue', value: '#2563eb', key: '6' },
  { name: 'Yellow', value: '#eab308', key: '4' },
  { name: 'Orange', value: '#f97316', key: '3' },
  { name: 'Purple', value: '#9333ea', key: '7' },
  { name: 'White', value: '#ffffff', key: '9' },
];

/** The offered colour a wire has. Circuits from the AI tutor can use names. */
export const findWireColor = (color: string) =>
  WIRE_COLORS.find((c) => c.value === color.toLowerCase() || c.name.toLowerCase() === color.toLowerCase());

/** An outline for wires that would fade into the canvas: dark ones in dark mode, pale ones in light mode. */
export function wireOutline(color: string, darkMode: boolean): string | null {
  const hex = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(findWireColor(color)?.value ?? color)?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return (darkMode ? brightness < 0.2 : brightness > 0.85) ? '#8b949e' : null;
}
