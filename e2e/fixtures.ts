import { expect, test as base, type Page } from '@playwright/test';

const HOUR = 60 * 60 * 1000;

/** Signed in as a guest. Fails the test if the page logs an error. */
export const test = base.extend({
  page: async ({ page }, runTest) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.text()} (${m.location().url})`); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.addInitScript((hour) => {
      const now = Date.now();
      localStorage.setItem('simuide.guest.v1', JSON.stringify({
        deviceId: 'e2e', sessionStartedAt: now, expiresAt: now + hour, cooldownUntil: now + 24 * hour,
      }));
    }, HOUR);
    await runTest(page);
    expect(errors, 'errors in the browser console').toEqual([]);
  },
});

export { expect };

/** A part on the canvas, by its label. */
export const part = (page: Page, label: string) => page.getByRole('group', { name: `${label},` });

/** Runs a command from the project menu. */
export async function runMenu(page: Page, group: string, item: string) {
  await page.getByTitle('Project menu').click();
  const menu = page.locator('.project-dropdown');
  await menu.getByRole('button', { name: group, exact: true }).click();
  await menu.getByRole('button', { name: item }).click();
}
