import { expect, part, test } from './fixtures';

test('clicks on the multimeter card do not reach the pins behind it', async ({ page }) => {
  await page.goto('/sandbox');
  await expect(part(page, 'U1')).toBeVisible();
  await page.getByTitle('Multimeter Probe').click();
  const card = page.getByRole('status').filter({ hasText: 'Multimeter' });
  const clear = card.getByRole('button', { name: 'Clear' });
  const canvas = page.locator('#circuit-canvas-container');
  const firstPin = canvas.locator('circle[r="3.5"]').first();
  const pin = (await firstPin.boundingBox())!;

  await page.mouse.click(pin.x + pin.width / 2, pin.y + pin.height / 2);
  await expect(card).toContainText('V+ U1.');
  await clear.click();
  await expect(card).toContainText('V+ —');

  // Drag the canvas with the middle button until that pin is behind Clear.
  const button = (await clear.boundingBox())!;
  const box = (await canvas.boundingBox())!;
  const by = { x: button.x + button.width / 2 - pin.x - pin.width / 2, y: button.y + button.height / 2 - pin.y - pin.height / 2 };
  const from = { x: box.x + 20, y: box.y + box.height - 40 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down({ button: 'middle' });
  await page.mouse.move(from.x + by.x, from.y + by.y);
  await page.mouse.up({ button: 'middle' });
  const moved = (await firstPin.boundingBox())!;
  expect(Math.hypot(moved.x + moved.width / 2 - button.x - button.width / 2, moved.y + moved.height / 2 - button.y - button.height / 2)).toBeLessThan(3);

  await clear.click();
  await expect(card).toContainText('V+ —');
  await card.getByText('Multimeter').click();
  await expect(card).toContainText('V+ —');
});
