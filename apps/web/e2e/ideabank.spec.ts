import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SERVICES = 'http://127.0.0.1:3101';

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test('the home page and header lead to the Idea Bank', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header').getByRole('link', { name: 'Idea Bank' })).toHaveAttribute(
    'href',
    '/ideabank',
  );
  await page.getByRole('link', { name: 'Open the Idea Bank' }).click();
  await expect(page).toHaveURL(/\/ideabank$/);
});

test('the page offers three products and is accessible', async ({ page, request }) => {
  await page.goto('/ideabank');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/ideabank$/);
  for (const name of ['The free ten', 'Series A: Start Small', 'Series B: Think Big']) {
    await expect(page.locator('#series').getByRole('heading', { name })).toBeVisible();
  }
  await expect(page.locator('#free ol > li')).toHaveCount(10);
  await expectAccessible(page);

  const pdf = await request.get(
    (await page.getByRole('link', { name: 'Download as PDF' }).getAttribute('href'))!,
  );
  expect(pdf.headers()['content-type']).toBe('application/pdf');
  const card = await request.get('/ideabank/opengraph-image');
  expect(card.headers()['content-type']).toBe('image/png');
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/ideabank</loc>');
});

test('buying Series B from its card', async ({ page, request }) => {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  await page.route('https://checkout.razorpay.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.Razorpay = class {
        constructor(options) { this.options = options; }
        async open() {
          if (this.options.amount !== 29900) throw new Error('wrong amount');
          const res = await fetch('${SERVICES}/test/pay?order=' + this.options.order_id);
          this.options.handler(await res.json());
        }
      };`,
    }),
  );
  await page.goto('/ideabank');
  await page.getByRole('link', { name: 'Get Series B' }).click();
  const buy = page.locator('#buy');
  await expect(buy.getByRole('radio', { name: /Series B/ })).toBeChecked();
  await buy.getByLabel('Full name').fill('Ravi Iyer');
  await buy.getByLabel('Email address').fill(email);
  await buy.getByLabel('Mobile number').fill('9876543210');
  await buy.getByRole('checkbox').check();
  await buy.getByRole('button', { name: 'Buy now — ₹299' }).click();

  await expect(page.getByRole('heading', { name: 'Your Idea Bank is ready' })).toBeVisible();
  await expect(page.getByText('Idea Bank Series B: Think Big is yours')).toBeVisible();
  await expectAccessible(page);
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download the PDF' }).click();
  expect((await downloading).suggestedFilename()).toContain('Series B');
  await expect
    .poll(async () => {
      const res = await request.get(`${SERVICES}/test/emails?to=${encodeURIComponent(email)}`);
      return (await res.json()).map((e: { subject: string }) => e.subject);
    })
    .toEqual(['Your Idea Bank: Idea Bank Series B: Think Big']);
});
