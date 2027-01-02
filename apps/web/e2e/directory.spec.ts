import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/discover', '/organizations', '/organizations/deccan-seedworks', '/ecosystem'];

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

test('search from /discover lands on filtered results', async ({ page }) => {
  await page.goto('/discover');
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

const SISTER_HOSTS = [
  'https://sasarjan.com',
  'https://talentexcel.com',
  'https://10xgrowth.com',
  'https://www.sevapremi.com',
  'https://itvidya.com',
  'https://nanhasitara.com',
];

test('the shared footer keeps the consent statement and the site links', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer.swc-footer');
  await expect(footer).toHaveClass(/swc-footer--lean/);
  await expect(footer).toContainText('published only with the listed organization');
  const siteLinks = footer.getByRole('navigation', { name: 'Incubator.in' });
  for (const path of ['/', '/i2ii', '/ideabank', '/bharat-sasarjan']) {
    await expect(siteLinks.locator(`a[href="${path}"]`)).toBeVisible();
  }
  await expect(footer.getByRole('link', { name: 'About the ecosystem' })).toBeVisible();
  for (const host of SISTER_HOSTS) {
    await expect(footer.locator(`a[href="${host}"]`).first()).toBeAttached();
  }
  // No CoCreator destination is configured yet, so the call to action stays hidden.
  await expect(page.getByRole('link', { name: /Become a CoCreator/i })).toHaveCount(0);
});

test('/ecosystem renders the eight sections and its footer does not link to itself', async ({
  page,
}) => {
  await page.goto('/ecosystem');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page).toHaveTitle(/CoCreating the Future, Together · Incubator\.in$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/ecosystem$/);
  for (const id of ['vision', 'cocreation', 'initiatives', 'systems', 'journey']) {
    await expect(page.locator(`#swc-${id}`)).toBeVisible();
  }
  await expect(page.locator('#swc-cocreator')).toBeVisible();
  await expect(page.locator('#swc-closing')).toBeVisible();
  await expect(page.locator('footer.swc-footer')).toBeVisible();
  await expect(page.locator('footer a[href="/ecosystem"]')).toHaveCount(0);
  const taglines = await page.evaluate(
    () => document.body.innerText.split('CoCreating the Future, Together.').length - 1,
  );
  expect(taglines).toBeLessThanOrEqual(2);
  await expect(page.getByRole('link', { name: /Become a CoCreator/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Start with I2II' })).toHaveAttribute(
    'href',
    '/i2ii',
  );
});

test('unknown pages still get the site footer', async ({ page }) => {
  expect((await page.goto('/no-such-page'))?.status()).toBe(404);
  await expect(page.getByRole('main')).toContainText('Page not found');
  await expect(page.locator('footer.swc-footer')).toHaveCount(1);
});

test('the home page pitches the virtual incubator and leads to I2II', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/virtual incubator/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /^https?:\/\/[^/]+\/?$/,
  );
  await expect(page.getByRole('link', { name: 'Share your idea' }).first()).toHaveAttribute(
    'href',
    '/i2ii#share',
  );
  await page.getByRole('link', { name: 'See how it works' }).click();
  await expect(page).toHaveURL(/\/i2ii$/);
});

test('the directory is kept out of navigation, search and the sitemap until launch', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await expect(page.locator('header').getByRole('link', { name: /organizations/i })).toHaveCount(0);
  await expect(page.locator('footer a[href="/organizations"]')).toHaveCount(0);
  await page.goto('/discover');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/organizations');
});
