import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const BASE = '/venture-sasarjan-studio';
const PAGES = [BASE, `${BASE}/logistics`, `${BASE}/health`, `${BASE}/education`];

for (const path of PAGES) {
  test(`${path} has no WCAG 2.1 AA violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test(`${path} does not scroll horizontally`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('studio page links to each cohort page', async ({ page }) => {
  await page.goto(BASE);
  await page.getByRole('link', { name: 'See the Logistics cohort' }).click();
  await expect(page).toHaveURL(`${BASE}/logistics`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Logistics cohort, led by Tamil Rajan',
  );
});

test('an unknown cohort is a 404', async ({ page }) => {
  const res = await page.goto(`${BASE}/not-a-cohort`);
  expect(res?.status()).toBe(404);
});
