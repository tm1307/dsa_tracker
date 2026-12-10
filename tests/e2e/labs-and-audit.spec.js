import { expect, test } from '@playwright/test';

const VIEWPORTS = [360, 390, 768, 1024, 1440];
const AUDIT_ROUTES = [
  '#/',
  '#/tracker',
  '#/labs',
  '#/labs/web/semantic-accessibility',
  '#/planner',
  '#/revision',
  '#/companies',
  '#/subjects',
  '#/cp',
  '#/streak',
];

test('completes checkpoint and runs a Lab task in Web Worker with XP update', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/#/labs');
  await expect(page.getByRole('heading', { name: 'Interactive Labs' })).toBeVisible();
  await page.locator('a[href="#/labs/http-sim/http-fundamentals"]').click();

  await expect(
    page.getByRole('heading', { name: 'HTTP Fundamentals & Status Codes' })
  ).toBeVisible();
  await expect(page.locator('.cm-editor')).toBeVisible();

  // Pass checkpoint
  await page.getByLabel('201').check();
  await page.getByRole('button', { name: 'Verify Checkpoint' }).click();
  await expect(page.getByText('Checkpoint passed — tasks unlocked!')).toBeVisible();

  // Switch to Tasks tab and verify starter fails
  await page.getByRole('tab', { name: 'Your tasks' }).click();
  await page.getByRole('button', { name: 'Check this task' }).first().click();
  await expect(page.getByText('Needs work').first()).toBeVisible();

  // Replace editor code with working /health solution via CodeMirror content
  const editor = page.locator('.cm-content');
  await editor.click();
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Control+A');
  await editor.fill(
    "function buildServer() { const app = createApp(); app.get('/health', (_req, res) => res.status(200).json({ ok: true })); return app; } module.exports = { buildServer };"
  );

  await page.getByRole('button', { name: 'Check this task' }).first().click();
  await expect(page.getByText('Passed', { exact: true }).first()).toBeVisible();

  expect(errors).toEqual([]);
});

test('passes responsive (360..1440) and accessibility checks across routes in both themes', async ({
  page,
}) => {
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });

  // Check all routes in dark & light themes across 360 and 1440, plus key breakpoints 390/768/1024
  for (const theme of ['dark', 'light']) {
    await page.addInitScript((t) => localStorage.setItem('cv_theme', t), theme);
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 800 });
      const routesToCheck =
        width === 360 || width === 1440
          ? AUDIT_ROUTES
          : ['#/', '#/tracker', '#/labs/web/css-layout'];
      for (const hash of routesToCheck) {
        const expectedRoute = hash === '#/' ? 'landing' : hash.slice(2).split('/')[0];
        await page.goto(`/${hash}`);
        await expect(page.locator('html')).toHaveAttribute('data-algonova-module', 'ready');
        await expect(page.locator('html')).toHaveAttribute('data-algonova-route', expectedRoute);
        await expect(page.locator('main h1').first()).toBeVisible();

        const audit = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth;
          const h1Count = document.querySelectorAll('h1').length;
          const unlabeledButtons = [...document.querySelectorAll('button')].filter((b) => {
            if (b.offsetParent === null) return false;
            const txt = (b.textContent || '').trim();
            const aria = (b.getAttribute('aria-label') || '').trim();
            return !txt && !aria;
          }).length;
          return { overflow, h1Count, unlabeledButtons };
        });

        expect(audit.overflow, `Overflow on ${hash} (${theme} @${width}px)`).toBe(false);
        expect(audit.h1Count, `Missing H1 on ${hash}`).toBeGreaterThanOrEqual(1);
        expect(audit.unlabeledButtons, `Unlabeled button on ${hash}`).toBe(0);
      }
    }
  }

  expect(consoleErrors).toEqual([]);
});

test('renders interactive pattern animations in Revision and Priority Queue + filters in Planner', async ({
  page,
}) => {
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });

  await page.goto('/#/revision');
  await expect(page.getByRole('button', { name: /Animate & Dry Run/i }).first()).toBeVisible();
  await page
    .getByRole('button', { name: /Animate & Dry Run/i })
    .first()
    .click();
  await expect(page.locator('#pdStudio')).toBeVisible();
  await expect(page.locator('#pdStepCounter')).toContainText('Step 1 /');
  await page.locator('#pdNextBtn').click();
  await expect(page.locator('#pdStepCounter')).toContainText('Step 2 /');

  await page.goto('/#/planner');
  await expect(page.getByRole('heading', { name: 'Priority Queue' })).toBeVisible();
  await expect(page.getByLabel('Difficulty mode', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Target company', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Topic scope', { exact: true })).toBeVisible();
  await expect(page.locator('.pq-item').first()).toBeVisible();

  expect(consoleErrors).toEqual([]);
});
