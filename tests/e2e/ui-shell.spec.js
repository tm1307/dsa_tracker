import { expect, test } from '@playwright/test';

test('lab-mock renders with ARIA tabs, keyboard nav, dialog/drawer Escape, and 360px layout', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/#/lab-mock');
  await expect(page.locator('.lab-split')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Semantic Landmarks & Accessible Forms' })
  ).toBeVisible();

  // Keyboard navigation across segmented tabs
  const chapterTab = page.getByRole('tab', { name: 'Chapter insights' });
  await chapterTab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Your tasks' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(page.getByText('Lab Tasks (0/2 passed)')).toBeVisible();

  // Dialog open + Escape close restores focus
  const helpBtn = page.getByRole('button', { name: 'Lab help' });
  await helpBtn.click();
  await expect(page.getByRole('dialog', { name: 'Workspace shortcuts' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Workspace shortcuts' })).toBeHidden();
  await expect(helpBtn).toBeFocused();

  // Theme toggle flips between dark and light and back
  const initialTheme = await page.locator('html').getAttribute('data-theme');
  const nextTheme = initialTheme === 'light' ? 'dark' : 'light';
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', nextTheme);
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', initialTheme);

  // Responsive 360px check: no horizontal overflow and mobile switcher visible
  await page.setViewportSize({ width: 360, height: 780 });
  await expect(page.locator('.lab-mobile-switcher')).toBeVisible();
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasHorizontalOverflow).toBe(false);

  expect(errors).toEqual([]);
});
