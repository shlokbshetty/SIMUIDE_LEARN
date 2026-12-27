import { expect, part, runMenu, test } from './fixtures';

test('the Learn dashboard loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Your learning path' })).toBeVisible();
  await expect(page.locator('#tracks > *').first()).toBeVisible();
  await expect(page.locator('#empty')).toBeHidden();
});

test('the Sandbox places a part, loads a template and shows its code', async ({ page }) => {
  page.on('dialog', (d) => void d.accept());
  await page.goto('/sandbox');
  await expect(part(page, 'U1')).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search components' }).fill('buzzer');
  await page.locator('.part-choice').getByRole('button', { name: /buzzer/i }).first().click();
  await page.locator('#circuit-canvas-container').click({ position: { x: 60, y: 60 } });
  await expect(page.locator('wokwi-buzzer')).toBeVisible();

  await runMenu(page, 'Help', 'Example Sketches');
  await page.getByRole('button', { name: 'Blink LED (D13)' }).click();
  await expect(page.locator('wokwi-buzzer')).toHaveCount(0);
  await expect(page.locator('wokwi-led')).toHaveCount(1);

  await page.getByRole('button', { name: 'Code', exact: true }).click();
  // The editor is a large download that starts here.
  await expect(page.locator('.monaco-editor').first()).toContainText('digitalWrite', { timeout: 20_000 });
});
