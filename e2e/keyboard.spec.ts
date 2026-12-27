import { expect, part, test } from './fixtures';

test('a part can be reached, moved, rotated, edited and deleted by keyboard', async ({ page }) => {
  await page.goto('/sandbox');
  const r1 = part(page, 'R1');
  const status = page.getByRole('status').first();
  await expect(r1).toBeVisible();

  await page.getByTitle('Project menu').focus();
  for (let i = 0; i < 80 && !(await r1.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(r1).toBeFocused();
  await expect(r1.locator('.part-focus')).not.toHaveCSS('stroke', 'none');

  const start = await r1.getAttribute('transform');
  await page.keyboard.press('ArrowRight');
  await expect(status).toHaveText('Moved R1 to (440, 100)');
  await page.keyboard.press('Shift+ArrowDown');
  await expect(status).toHaveText('Moved R1 to (440, 200)');
  // Both moves are one undo step.
  await page.keyboard.press('Control+z');
  await expect(r1).toHaveAttribute('transform', start!);

  await page.keyboard.press('r');
  await expect(status).toHaveText('Rotated R1 to 90°');

  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Resistance', { exact: true })).toBeFocused();
  await page.keyboard.type('470');
  await page.keyboard.press('Enter');
  await expect(r1).toHaveAccessibleName(/470/);
  // The first Escape cancels the edit, the second goes back to the part.
  await page.keyboard.type('9');
  await page.keyboard.press('Escape');
  await expect(r1).not.toBeFocused();
  await page.keyboard.press('Escape');
  await expect(r1).toBeFocused();
  await expect(r1).toHaveAccessibleName(/470/);

  await page.keyboard.press('Delete');
  await expect(r1).toHaveCount(0);
  await expect(status).toHaveText('Deleted R1');
  await expect(page.getByRole('application', { name: 'Circuit canvas' })).toBeFocused();
});

test('a part can be placed without a mouse, and the parts list skipped', async ({ page }) => {
  await page.goto('/sandbox');
  await expect(part(page, 'U1')).toBeVisible();
  const status = page.getByRole('status').first();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to circuit' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(part(page, 'U1')).toBeFocused();

  await page.keyboard.press('Control+f');
  await page.keyboard.type('buzzer');
  const choice = page.locator('.part-choice > button:first-child').first();
  for (let i = 0; i < 8 && !(await choice.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const buzzer = page.locator('[data-part-id]', { has: page.locator('wokwi-buzzer') });
  await expect(buzzer).toBeFocused();
  await expect(status).toContainText('Placed');

  const place = await buzzer.getAttribute('transform');
  await page.keyboard.press('ArrowLeft');
  await expect(status).toContainText('Moved');
  expect(await buzzer.getAttribute('transform')).not.toBe(place);
});

test('the course map keeps focus and gives it back', async ({ page }) => {
  await page.goto('/curriculum/preview/index.html?lesson=m1-l1-blink-external-led');
  const open = page.locator('#courseMapBtn');
  await open.focus();
  await page.keyboard.press('Enter');
  const map = page.getByRole('dialog', { name: 'Course map' });
  await expect(map).toBeVisible();
  await expect(map.getByRole('button', { name: 'Close' })).toBeFocused();
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press(i < 20 ? 'Tab' : 'Shift+Tab');
    const behind = await map.evaluate((d) => document.activeElement !== document.body && !d.contains(document.activeElement));
    expect(behind, 'focus went behind the map').toBe(false);
  }
  await page.keyboard.press('Escape');
  await expect(map).toBeHidden();
  await expect(open).toBeFocused();
});

test('the course map can be read in dark mode', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('simuide-theme', 'dark'));
  await page.goto('/curriculum/preview/index.html?lesson=m1-l1-blink-external-led');
  await page.locator('#courseMapBtn').click();
  for (const title of ['.module-title', '.lab-card-title']) {
    const lightness = await page.locator(`#courseMapModal ${title}`).first().evaluate((el) => Math.min(...getComputedStyle(el).color.match(/\d+/g)!.slice(0, 3).map(Number)));
    expect(lightness, title).toBeGreaterThan(150);
  }
});
