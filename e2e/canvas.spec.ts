import { expect, part, runMenu, test } from './fixtures';

test('a shaky click selects a part without moving it', async ({ page }) => {
  await page.goto('/sandbox');
  await runMenu(page, 'View', 'Snap to Grid');
  const r1 = part(page, 'R1');
  const place = await r1.getAttribute('transform');
  const box = (await r1.locator('wokwi-resistor').boundingBox())!;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + 2, at.y + 1);
  await page.mouse.up();
  await expect(page.getByLabel('R1 properties')).toBeVisible();
  expect(await r1.getAttribute('transform')).toBe(place);

  // A real drag still moves it.
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + 20, at.y + 30, { steps: 4 });
  await page.mouse.up();
  expect(await r1.getAttribute('transform')).not.toBe(place);
});

test('every part in the list can be placed', async ({ page }) => {
  test.slow();
  await page.goto('/sandbox');
  await page.getByRole('searchbox', { name: 'Search components' }).fill(' ');
  const choices = page.locator('.part-choice > button:first-child');
  const count = await choices.count();
  expect(count).toBeGreaterThan(40);
  for (let i = 0; i < count; i++) {
    await choices.nth(i).click();
    await page.locator('#circuit-canvas-container').click({ position: { x: 40, y: 40 } });
    await expect(page.locator('[data-part-id]')).toHaveCount(4);
    await page.keyboard.press('Delete');
    await expect(page.locator('[data-part-id]')).toHaveCount(3);
  }
});

test('a part can be placed on top of another, as on a breadboard', async ({ page }) => {
  await page.goto('/sandbox');
  const search = page.getByRole('searchbox', { name: 'Search components' });
  const place = async (name: string, position: { x: number; y: number }) => {
    await search.fill(name);
    await page.locator('.part-choice > button:first-child').first().click();
    await page.locator('#circuit-canvas-container').click({ position });
  };
  await place('breadboard', { x: 30, y: 30 });
  await expect(page.locator('[data-part-id]')).toHaveCount(4);
  const board = (await part(page, 'BB1').boundingBox())!;
  const canvas = (await page.locator('#circuit-canvas-container').boundingBox())!;
  await place('resistor', { x: board.x - canvas.x + 60, y: board.y - canvas.y + 60 });
  await expect(page.locator('[data-part-id]')).toHaveCount(5);
  await expect(page.getByLabel('R2 properties')).toBeVisible();
});

test('the scrollbars leave the circuit alone', async ({ page }) => {
  await page.goto('/sandbox');
  await part(page, 'R1').click();
  const box = (await page.locator('#circuit-canvas-container').boundingBox())!;
  await page.mouse.click(box.x + box.width - 4, box.y + 40);
  await expect(page.getByLabel('R1 properties')).toBeVisible();

  await page.locator('.part-choice button').first().click();
  await page.mouse.click(box.x + 60, box.y + box.height - 4);
  await expect(page.locator('[data-part-id]')).toHaveCount(3);
});

test('a right-click keeps a selection of several parts', async ({ page }) => {
  await page.goto('/sandbox');
  await part(page, 'R1').click();
  await page.keyboard.press('Control+a');
  const bar = page.getByRole('toolbar', { name: 'Selected parts' });
  await expect(bar).toContainText('3 selected');
  await part(page, 'R1').click({ button: 'right' });
  await expect(bar).toContainText('3 selected');

  // One part on its own still opens its properties.
  await page.locator('#circuit-canvas-container').click({ position: { x: 30, y: 300 } });
  await expect(bar).toBeHidden();
  await part(page, 'R1').click({ button: 'right' });
  await expect(page.getByLabel('Resistance', { exact: true })).toBeFocused();
});
