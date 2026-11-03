import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/organizations', '/organizations/deccan-seedworks', '/ecosystem'];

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

test('search from the home page lands on filtered results', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search organizations').fill('climate');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/\/organizations\?q=climate/);
  await expect(page.getByRole('link', { name: 'Narmada Climate Accelerator' })).toBeVisible();
});

test('sector filter includes subsector-tagged organizations', async ({ page }) => {
  await page.goto('/organizations?sector=sector.fintech');
  await expect(page.getByRole('link', { name: 'Ganga Payments Lab' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kaveri Angel Collective' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Deccan Seedworks Incubator' })).toHaveCount(0);
});

test('empty results show guidance', async ({ page }) => {
  await page.goto('/organizations?q=zzzz-no-such-thing');
  await expect(page.getByRole('heading', { name: 'No organizations found' })).toBeVisible();
});

test('profile page ships canonical URL and Organization JSON-LD', async ({ page }) => {
  await page.goto('/organizations/deccan-seedworks');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Deccan Seedworks Incubator' }),
  ).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/organizations\/deccan-seedworks$/,
  );
  const jsonLd = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  );
  expect(jsonLd['@type']).toBe('Organization');
  expect(jsonLd.name).toBe('Deccan Seedworks Incubator');
});

test('unknown and malformed slugs return 404', async ({ page }) => {
  expect((await page.goto('/organizations/does-not-exist'))?.status()).toBe(404);
  expect((await page.goto('/organizations/%3Cscript%3E'))?.status()).toBe(404);
});

test('demo deployments are not indexable', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Disallow: \/$/m);
});

test('the revalidate endpoint rejects unauthenticated calls', async ({ request }) => {
  expect((await request.post('/api/revalidate')).status()).toBe(401);
  expect(
    (
      await request.post('/api/revalidate', { headers: { authorization: 'Bearer wrong' } })
    ).status(),
  ).toBe(401);
});

test('security headers are set', async ({ request }) => {
  const res = await request.get('/');
  expect(res.headers()['x-frame-options']).toBe('DENY');
  expect(res.headers()['x-content-type-options']).toBe('nosniff');
  expect(res.headers()['x-powered-by']).toBeUndefined();
});
