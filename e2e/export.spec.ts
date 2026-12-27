import { readFileSync } from 'node:fs';
import { expect, part, runMenu, test } from './fixtures';

test('an exported SVG shows the parts and nothing that is only for editing', async ({ page }) => {
  await page.goto('/sandbox');
  await expect(part(page, 'U1')).toBeVisible();
  await part(page, 'R1').click();
  await page.keyboard.press('Control+a');
  const saved = page.waitForEvent('download');
  await runMenu(page, 'File', 'Export Circuit (SVG)');
  const svg = readFileSync(await (await saved).path(), 'utf8');
  expect(svg).not.toMatch(/data-editing|foreignObject|wokwi-/);

  // Draw the file on its own, as another program would, and look at the colours where the parts are.
  const seen = await page.evaluate(async (text) => {
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
    await image.decode();
    const [x0, y0] = /viewBox="([^"]+)"/.exec(text)![1].split(' ').map(Number);
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    /** The share of a box, in canvas coordinates, whose colour passes. */
    const share = (x: number, y: number, w: number, h: number, passes: (r: number, g: number, b: number) => boolean) => {
      const { data } = context.getImageData(x - x0, y - y0, w, h);
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (passes(data[i], data[i + 1], data[i + 2])) n++;
      return n / (w * h);
    };
    return {
      board: share(100, 160, 274, 202, (r, g, b) => r < 90 && g > 80 && b > 120),
      led: share(580, 60, 40, 50, (r, g, b) => r > 180 && g < 110 && b < 110),
      resistor: share(420, 100, 59, 11, (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) > 30),
      selection: share(90, 150, 300, 230, (r, g, b) => r < 20 && Math.abs(g - 120) < 12 && Math.abs(b - 215) < 12),
    };
  }, svg);
  expect(seen.board).toBeGreaterThan(0.3);
  expect(seen.led).toBeGreaterThan(0.1);
  expect(seen.resistor).toBeGreaterThan(0.2);
  expect(seen.selection).toBe(0);
});
