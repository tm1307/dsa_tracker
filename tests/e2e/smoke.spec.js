import { expect, test } from '@playwright/test';

const ROUTES = [
  { hash: '#/', heading: /Structured DSA Practice/i },
  { hash: '#/tracker', heading: /DSA Tracker/i },
  { hash: '#/labs', heading: /Semantic Landmarks|Labs/i },
  { hash: '#/planner', heading: /Smart Study Planner/i },
  { hash: '#/revision', heading: /Concept Revision/i },
  { hash: '#/companies', heading: /Company Problem Sets/i },
  { hash: '#/subjects', heading: /Core CS Subjects/i },
  { hash: '#/cp', heading: /CP Tracker/i },
  { hash: '#/streak', heading: /Streak & Activity/i },
];

test('every route loads with zero console/page errors and preserves bug fixes', async ({
  page,
}) => {
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  for (const r of ROUTES) {
    await page.goto(`/${r.hash}`);
    await expect(page.locator('html')).toHaveAttribute('data-algonova-module', 'ready');
    await expect(page.getByRole('heading', { name: r.heading }).first()).toBeVisible();
  }

  // Verify daily pick link points to a direct problem URL, not generic /problemset/
  await page.goto('/#/tracker');
  const dailyHref = await page.locator('#dailyPickLink').getAttribute('href');
  expect(dailyHref).toContain('leetcode.com/problems/');
  expect(dailyHref).not.toContain('/problemset/');

  // Verify problem note safely handles HTML-like text inside textarea
  const firstNoteBtn = page.getByRole('button', { name: /Notes for /i }).first();
  await firstNoteBtn.click();
  const noteInput = page.locator('.prob-note-box textarea').first();
  const payload = '</textarea><img src=x onerror="window.__xss=1">';
  await noteInput.fill(payload);
  await noteInput.dispatchEvent('change');
  await firstNoteBtn.click();
  await firstNoteBtn.click();
  await expect(page.locator('.prob-note-box textarea').first()).toHaveValue(payload);
  expect(await page.evaluate(() => Boolean(window.__xss))).toBe(false);

  // Verify legacy whiteboard HTML is reachable
  const wbResponse = await page.request.get(
    '/c_oop_internals_solid_excalidraw_concept_whiteboard.html'
  );
  expect(wbResponse.status()).toBe(200);

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
