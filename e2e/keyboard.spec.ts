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
