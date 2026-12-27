import { CIRCUIT_TEMPLATES } from '../src/project/examples';
import { expect, part, runMenu, test } from './fixtures';

/** Pairs of wires that run along the same line. Wires to the same pin have to leave it together, so they don't count. */
function overlaps(paths: SVGPathElement[]): string[] {
  const wires = paths.map((path) => {
    const n = path.getAttribute('d')!.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g)!.map(Number);
    return n.flatMap((x, i) => (i % 2 === 0 ? [[x, n[i + 1]]] : []));
  });
  const shared = (a: number[][], b: number[][]) => {
    let sum = 0;
    for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) for (const axis of [0, 1]) {
      const [p, q, r, s] = [a[i - 1], a[i], b[j - 1], b[j]];
      const across = 1 - axis;
      if ([q, r, s].some((o) => Math.abs(o[across] - p[across]) > 2)) continue;
      sum += Math.max(0, Math.min(Math.max(p[axis], q[axis]), Math.max(r[axis], s[axis])) - Math.max(Math.min(p[axis], q[axis]), Math.min(r[axis], s[axis])));
    }
    return sum;
  };
  const meet = (a: number[][], b: number[][]) => [a[0], a[a.length - 1]].some((p) => [b[0], b[b.length - 1]].some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1));
  return wires.flatMap((a, i) => wires.slice(i + 1).flatMap((b, j) => {
    const length = meet(a, b) ? 0 : shared(a, b);
    return length > 5 ? [`wires ${i} and ${i + 1 + j}: ${Math.round(length)} px`] : [];
  }));
}

test('wires in the starter circuit and every template can be told apart', async ({ page }) => {
  page.on('dialog', (d) => void d.accept());
  await page.goto('/sandbox');
  const wires = page.locator('path[data-wire]');
  await expect(part(page, 'U1')).toBeVisible();
  await expect(wires).toHaveCount(3);
  expect(await wires.evaluateAll(overlaps), 'starter').toEqual([]);

  for (const template of CIRCUIT_TEMPLATES) {
    await runMenu(page, 'Help', 'Example Sketches');
    await page.locator('dialog').getByRole('button', { name: template.name }).click();
    await expect(part(page, template.parts[1].label)).toBeVisible();
    await expect(wires).toHaveCount(template.wires.length);
    expect(await wires.evaluateAll(overlaps), template.name).toEqual([]);
  }
});
