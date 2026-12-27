import { expect, part, runMenu, test } from './fixtures';

test('a dialog keeps focus and leaves the circuit alone', async ({ page }) => {
  await page.goto('/sandbox');
  await part(page, 'R1').click();
  await runMenu(page, 'Help', 'About SimuIDE');
  const dialog = page.getByRole('dialog', { name: 'About SimuIDE' });
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Delete');
  await page.keyboard.press('Control+x');
  await expect(part(page, 'R1')).toBeVisible();

  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    const behind = await dialog.evaluate((d) => document.activeElement !== document.body && !d.contains(document.activeElement));
    expect(behind, 'focus went behind the dialog').toBe(false);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByTitle('Project menu')).toBeFocused();
});
