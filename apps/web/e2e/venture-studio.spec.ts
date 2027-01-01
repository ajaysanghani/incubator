import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const BASE = '/bharat-sasarjan';
const PAGES = [
  BASE,
  `${BASE}/xr-gaming`,
  `${BASE}/cybersecurity`,
  `${BASE}/deeptech`,
  `${BASE}/quantum`,
  `${BASE}/higher-education`,
  `${BASE}/cancer-care`,
  `${BASE}/logistics`,
  `${BASE}/agriculture`,
  `${BASE}/apply`,
  `${BASE}/webinar`,
  `${BASE}/join`,
];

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

test('the home page links to Bharat SaSarjan', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore Bharat SaSarjan' }).click();
  await expect(page).toHaveURL(BASE);
});

test('studio page links to each cohort page', async ({ page }) => {
  await page.goto(BASE);
  await page.getByRole('link', { name: 'See the Logistics cohort' }).click();
  await expect(page).toHaveURL(`${BASE}/logistics`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Logistics cohort');
});

test('old addresses redirect permanently to the new ones', async ({ request }) => {
  const moved = {
    '/venture-sasarjan-studio': BASE,
    '/venture-sasarjan-studio/apply?track=incubation': `${BASE}/apply?track=incubation`,
    '/venture-sasarjan-studio/health-shivam-singla': `${BASE}/cancer-care`,
    '/venture-sasarjan-studio/education': `${BASE}/higher-education`,
    '/venture-sasarjan-studio/logistics': `${BASE}/logistics`,
  };
  for (const [from, to] of Object.entries(moved)) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(res.headers().location, from).toBe(to);
  }
});

test('an unknown cohort is a 404', async ({ page }) => {
  const res = await page.goto(`${BASE}/not-a-cohort`);
  expect(res?.status()).toBe(404);
});

test('an application with missing answers shows errors and focuses the first one', async ({
  page,
}) => {
  await page.goto(`${BASE}/apply?track=incubation&cohort=health-shivam-singla`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Apply to the Cancer Care cohort',
  );
  await expect(page.getByLabel('Track')).toHaveValue('Incubation');
  await expect(page.getByLabel('Cohort')).toHaveValue('Cancer Care');
  await page.getByRole('button', { name: 'Send my application' }).click();
  await expect(page.getByLabel('Venture type')).toBeFocused();
  await expect(page.getByText('Please choose a venture type.')).toBeVisible();
});

test('a webinar registration is saved to Notion as an incubator.in lead', async ({
  page,
  request,
}) => {
  const email = `webinar-${Date.now()}@example.com`;
  await page.goto(`${BASE}/webinar`);
  await page.getByLabel('Full name').fill('Asha Rao');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('What describes you best?').selectOption('Student');
  // The form ignores anything sent within three seconds of loading, as spam protection.
  await page.waitForTimeout(3200);
  await page.getByRole('button', { name: 'Register for the webinar' }).click();
  await expect(page.getByRole('heading', { name: /You are registered/ })).toBeFocused();

  const pages = await (await request.get('http://127.0.0.1:3101/test/notion')).json();
  const saved = pages.find(
    (p: { properties: { Email: { email: string } } }) => p.properties.Email.email === email,
  );
  expect(saved.properties.Type.select.name).toBe('Webinar Registration');
  expect(saved.properties.Website.select.name).toBe('incubator.in');
});

test('the lead form API refuses requests from other sites', async ({ request }) => {
  const res = await request.post('/api/venture-studio', {
    headers: { origin: 'https://example.com' },
    data: { kind: 'webinar', elapsed: 5000 },
  });
  expect(res.status()).toBe(403);
});
