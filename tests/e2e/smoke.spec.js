import { expect, test } from '@playwright/test';

const TABS = [
  'tracker',
  'planner',
  'notespace',
  'revision',
  'companies',
  'subjects',
  'cp',
  'devplanner',
  'streak',
];

test('landing and all dashboard routes load with zero console errors', async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  await page.goto('/');
  await expect(page.locator('#landing-page')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-algonova-module', 'ready');

  await page.getByRole('button', { name: /Open Workspace/i }).click();
  await expect(page.locator('#app-dashboard')).toBeVisible();

  for (const tab of TABS) {
    await page.locator(`#tab-btn-${tab}`).click();
    await expect(page.locator(`#tab-${tab}`)).toHaveClass(/active/);
  }

  // Verify a copied legacy whiteboard HTML is reachable in the built dist/ preview
  const wbResponse = await page.request.get(
    '/c_oop_internals_solid_excalidraw_concept_whiteboard.html'
  );
  expect(wbResponse.status()).toBe(200);

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
