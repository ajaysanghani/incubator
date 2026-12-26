import AxeBuilder from '@axe-core/playwright';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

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

const newEmail = () => `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;

async function emailTo(request: APIRequestContext, to: string, subject: RegExp) {
  let found: { subject: string; text: string } | undefined;
  await expect
    .poll(async () => {
      const list = await (
        await request.get(`${SERVICES}/test/emails?to=${encodeURIComponent(to)}`)
      ).json();
      found = list.findLast((e: { subject: string }) => subject.test(e.subject));
      return Boolean(found);
    })
    .toBe(true);
  return found!;
}

/** Replaces Razorpay's hosted window with one that pays, or closes, at once. */
async function stubCheckout(page: Page, outcome: 'pay' | 'dismiss') {
  await page.route('https://checkout.razorpay.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.Razorpay = class {
        constructor(options) { this.options = options; }
        async open() {
          if (${JSON.stringify(outcome)} === 'dismiss') return this.options.modal.ondismiss();
          const res = await fetch('${SERVICES}/test/pay?order=' + this.options.order_id);
          this.options.handler(await res.json());
        }
      };`,
    }),
  );
}

async function fillAboutYou(page: Page, email: string, ageGroup = '22–30') {
  const form = page.locator('#share');
  await form.getByLabel('Full name').fill('Asha Rao');
  await form.getByLabel('Email address').fill(email);
  await form.getByLabel('Mobile number').fill('98765 43210');
  await form.getByLabel('City').fill('Pune');
  await form.getByLabel('State').selectOption('Maharashtra');
  await form.getByLabel('Age group').selectOption(ageGroup);
  await form.getByLabel('Current profile').selectOption('Student');
}

async function fillIdea(page: Page, name: string) {
  await page.getByLabel('What is the name of your idea').fill(name);
  await page.getByLabel('Describe your idea').fill('Residents compost wet waste together.');
  await page.getByLabel('What problem are you').fill('Wet waste goes to landfill.');
  await page.getByRole('checkbox', { name: 'Communities' }).check();
  await page.getByLabel('What solution are you').fill('Shared composting units in each lane.');
  await page.getByLabel('What stage are you at').selectOption('Just an idea');
  await page.getByLabel('Which category fits best').selectOption('Climate and Environment');
}

async function acceptConsents(page: Page) {
  for (const name of [
    /information provided is accurate/,
    /agree to be contacted/,
    /Privacy Policy/,
    /does not guarantee/,
  ]) {
    await page.getByRole('checkbox', { name }).check();
  }
}

async function signInAsAdmin(page: Page, email = 'admin@example.com') {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('demo-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ideas' })).toBeVisible();
}

for (const path of [
  '/i2ii',
  '/i2ii/privacy',
  '/i2ii/terms',
  '/i2ii/refund-policy',
  '/i2ii/guide/recover',
  '/i2ii/guide/not-a-real-link',
  '/i2ii/guardian/not-a-real-link',
  '/admin/login',
]) {
  test(`${path} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expectAccessible(page);
  });
}

test('the landing page carries its SEO metadata', async ({ page, request }) => {
  await page.goto('/i2ii');
  await expect(page).toHaveTitle(
    'I2II — Idea to Income & Impact | Startup Pre-Incubation & Incubation',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/i2ii$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  const image = await page.locator('meta[property="og:image"]').first().getAttribute('content');
  const card = await request.get(new URL(image!).pathname);
  expect(card.headers()['content-type']).toBe('image/png');
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  const types = data['@graph'].map((node: { '@type': string }) => node['@type']);
  expect(types).toEqual(['WebPage', 'FAQPage', 'Product']);
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/i2ii</loc>');
});

test('sharing an idea, from first error to reference number', async ({ page, request }) => {
  const email = newEmail();
  await page.goto('/i2ii#share');
  const next = page.getByRole('button', { name: 'Continue' });

  await next.click();
  await expect(page.getByText('Choose your state')).toBeVisible();
  await expect(page.locator('#share').getByLabel('Full name')).toBeFocused();
  await expectAccessible(page);

  await fillAboutYou(page, email);
  await next.click();
  await expect(page.getByRole('heading', { name: 'About your idea', exact: true })).toBeFocused();
  await fillIdea(page, 'Compost loop');

  // A reload must not lose what was typed.
  await page.reload();
  await expect(page.locator('#share').getByLabel('Full name')).toHaveValue('Asha Rao');
  await next.click();
  await expect(page.getByLabel('What is the name of your idea')).toHaveValue('Compost loop');

  const attachment = page.getByLabel(/Supporting file/);
  await attachment.setInputFiles({
    name: 'notes.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('this is not really a PDF'),
  });
  await next.click();
  await expectAccessible(page);
  const send = page.getByRole('button', { name: 'Send my idea' });
  await send.click();
  await expect(page.getByText('We need this to reply to you')).toBeVisible();
  await acceptConsents(page);
  await send.click();

  // The server checks the file's contents and the form returns to that step.
  await expect(page.getByText('Choose a PDF, PPTX, DOCX, PNG or JPG file')).toBeVisible();
  await page.getByRole('button', { name: 'Remove file' }).click();
  await attachment.setInputFiles({
    name: 'notes.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4 real enough'),
  });
  await next.click();
  await send.click();

  const reference = page.getByTestId('reference');
  await expect(reference).toHaveText(/^I2II-\d{4}-[2-9A-Z]{6}$/);
  await expect(page.getByRole('heading', { name: 'Thank you for sharing' })).toBeFocused();
  await expectAccessible(page);
  const confirmation = await emailTo(request, email, /We have your idea/);
  expect(confirmation.subject).toContain(await reference.textContent());
  // The guide form is ready to go with the same details.
  await expect(page.locator('#guide').getByLabel('Email address')).toHaveValue(email);
});

test('an under-18 applicant waits for their guardian', async ({ page, request }) => {
  const guardian = newEmail();
  await page.goto('/i2ii#share');
  await fillAboutYou(page, newEmail(), 'Below 18');
  await page.getByLabel('Parent or guardian’s name').fill('Meera Rao');
  await page.getByLabel('Parent or guardian’s email').fill(guardian);
  await page.getByRole('button', { name: 'Continue' }).click();
  await fillIdea(page, 'School garden');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('checkbox', { name: /occasional emails/ })).toHaveCount(0);
  await acceptConsents(page);
  await page.getByRole('button', { name: 'Send my idea' }).click();
  await expect(page.getByText('We are asking your parent or guardian')).toBeVisible();

  const { text } = await emailTo(request, guardian, /consent is needed/);
  await page.goto(/\/i2ii\/guardian\/\S+/.exec(text)![0]);
  await expectAccessible(page);
  await page.getByRole('button', { name: 'and I agree' }).click();
  await expect(page.getByRole('heading', { name: 'your consent is recorded' })).toBeVisible();
});

test('buying the guide, downloading it and getting the link again', async ({ page, request }) => {
  const email = newEmail();
  await stubCheckout(page, 'pay');
  await page.goto('/i2ii#guide');
  const guide = page.locator('#guide');
  await guide.getByRole('button', { name: 'Buy now' }).click();
  await expect(guide.getByText('Please accept the terms')).toBeVisible();
  await guide.getByLabel('Full name').fill('Ravi Iyer');
  await guide.getByLabel('Email address').fill(email);
  await guide.getByLabel('Mobile number').fill('9876543210');
  await guide.getByRole('checkbox').check();
  await guide.getByRole('button', { name: 'Buy now' }).click();

  await expect(page.getByRole('heading', { name: 'Your guide is ready' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expectAccessible(page);
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download the PDF' }).click();
  expect((await downloading).suggestedFilename()).toMatch(/\.pdf$/);

  await emailTo(request, email, /Your guide/);
  await page.goto('/i2ii/guide/recover');
  await page.getByLabel('Email address you used').fill(email);
  await page.getByRole('button', { name: 'Email me a new link' }).click();
  await expect(page.getByText('If that address has a paid download')).toBeVisible();
  await expect
    .poll(async () => {
      const res = await request.get(`${SERVICES}/test/emails?to=${encodeURIComponent(email)}`);
      return (await res.json()).length;
    })
    .toBe(2);
});

test('closing the checkout explains what happened', async ({ page }) => {
  await stubCheckout(page, 'dismiss');
  await page.goto('/i2ii#guide');
  const guide = page.locator('#guide');
  await guide.getByLabel('Full name').fill('Ravi Iyer');
  await guide.getByLabel('Email address').fill(newEmail());
  await guide.getByLabel('Mobile number').fill('9876543210');
  await guide.getByRole('checkbox').check();
  await guide.getByRole('button', { name: 'Buy now' }).click();
  await expect(guide.getByText('Payment was not completed')).toBeVisible();
  await expect(guide.getByRole('button', { name: 'Buy now' })).toBeVisible();
});

test('the dashboard is closed to visitors', async ({ page, request }) => {
  for (const path of ['/admin/i2ii', '/admin/i2ii/purchases']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
  expect((await request.get('/admin/i2ii/export')).status()).toBe(403);
  await page.getByLabel('Email').fill('stranger@example.com');
  await page.getByLabel('Password').fill('demo-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('do not match an admin account')).toBeVisible();
});

test('an admin reviews, notes and exports an idea', async ({ page }) => {
  const name = `Admin test ${Math.random().toString(36).slice(2, 8)}`;
  await page.goto('/i2ii#share');
  await fillAboutYou(page, newEmail());
  await page.getByRole('button', { name: 'Continue' }).click();
  await fillIdea(page, name);
  await page.getByRole('button', { name: 'Continue' }).click();
  await acceptConsents(page);
  await page.getByRole('button', { name: 'Send my idea' }).click();
  await expect(page.getByTestId('reference')).toBeVisible();

  await signInAsAdmin(page);
  await page.getByLabel('Name, email, idea or reference').fill(name);
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByText('1 idea', { exact: true })).toBeVisible();
  await expectAccessible(page);

  const href = await page.getByRole('link', { name: 'Export to CSV' }).getAttribute('href');
  const csv = await page.request.get(href!);
  expect(await csv.text()).toContain(name);

  await page.getByRole('link', { name }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await page.locator('select[name=status]').selectOption('Under Review');
  await page.getByRole('button', { name: 'Save status' }).click();
  await expect(page.getByText('New Submission → Under Review')).toBeVisible();
  await page.getByLabel('Internal note').fill('Call on Monday');
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.getByText('Call on Monday')).toBeVisible();
  await expectAccessible(page);

  await page.goto('/admin/i2ii/purchases');
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test('a viewer can look but not edit or export', async ({ page }) => {
  await signInAsAdmin(page, 'viewer@example.com');
  await expect(page.getByRole('link', { name: 'Export to CSV' })).toHaveCount(0);
  expect((await page.request.get('/admin/i2ii/export')).status()).toBe(403);
});
