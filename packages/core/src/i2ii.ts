import { z } from 'zod';

/** Option lists, validation and constants for the I2II (Idea to Income & Impact) programme. */

export const AGE_GROUPS = ['Below 18', '18–21', '22–30', '31–40', '41–50', 'Above 50'] as const;
export const MINOR_AGE_GROUP = 'Below 18';

export const CURRENT_PROFILES = [
  'Student',
  'Working Professional',
  'Entrepreneur',
  'Researcher',
  'Freelancer',
  'Homemaker',
  'Other',
] as const;

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Outside India',
] as const;

export const TARGET_AUDIENCES = [
  'Individuals',
  'Businesses',
  'Communities',
  'Government',
  'Educational institutions',
  'Other',
] as const;

export const VENTURE_STAGES = [
  'Just an idea',
  'Researching the opportunity',
  'Validating the problem',
  'Developing a solution',
  'Building a prototype',
  'Have an MVP',
  'Have initial customers/users',
  'Already generating revenue',
  'Existing business exploring a new opportunity',
] as const;

export const INDUSTRY_CATEGORIES = [
  'Technology',
  'AI and Automation',
  'Education',
  'Healthcare',
  'Agriculture',
  'Manufacturing',
  'Financial Services',
  'Climate and Environment',
  'Community Development',
  'Consumer Products',
  'Professional Services',
  'Social Enterprise',
  'Other',
] as const;

export const REVENUE_MODELS = [
  'Product sales',
  'Subscription',
  'Service fees',
  'Marketplace commission',
  'Licensing',
  'Advertising',
  'Grants and donations',
  'Not yet decided',
  'Other',
] as const;

export const TEAM_STATUSES = [
  'Solo founder',
  'Two founders',
  'Three or more founders',
  'Looking for co-founders',
  'Have an existing organisation',
] as const;

export const SUPPORT_OPTIONS = [
  'Idea validation',
  'Market research',
  'Business model development',
  'Finding co-founders',
  'Technology development',
  'Legal and compliance guidance',
  'Mentorship',
  'Funding connections',
  'MVP development',
  'Marketing and sales',
  'Incubation support',
] as const;

export const SUBMISSION_STATUSES = [
  'New Submission',
  'Under Review',
  'Initial Conversation',
  'Opportunity Discovery',
  'Pre-Incubation',
  'Incubation Candidate',
  'Not Proceeding',
  'On Hold',
] as const;
export const SubmissionStatus = z.enum(SUBMISSION_STATUSES);
export type SubmissionStatus = z.infer<typeof SubmissionStatus>;

export const GUIDE = {
  productCode: 'pre-incubation-guide',
  name: 'Pre-Incubation Knowledge & Checklist',
  /** Paise, as Razorpay expects. */
  amount: 9900,
  currency: 'INR',
  priceLabel: '₹99',
} as const;

/** The two paid Idea Bank PDFs (/ideabank). The free ten ideas are published on the page. */
export const IDEA_BANK_A = {
  productCode: 'idea-bank-series-a',
  name: 'Idea Bank Series A: Start Small',
  amount: 29900,
  currency: 'INR',
  priceLabel: '₹299',
} as const;
export const IDEA_BANK_B = {
  productCode: 'idea-bank-series-b',
  name: 'Idea Bank Series B: Think Big',
  amount: 29900,
  currency: 'INR',
  priceLabel: '₹299',
} as const;

/** Everything on sale. The server looks prices up here; a request only names a product. */
export const PRODUCTS = [GUIDE, IDEA_BANK_A, IDEA_BANK_B] as const;
export type Product = (typeof PRODUCTS)[number];
export type ProductCode = Product['productCode'];
const PRODUCT_CODES = [
  GUIDE.productCode,
  IDEA_BANK_A.productCode,
  IDEA_BANK_B.productCode,
] as const;

export function getProduct(code: string): Product {
  const product = PRODUCTS.find((p) => p.productCode === code);
  if (!product) throw new Error(`Unknown product ${code}`);
  return product;
}

const required = (label: string, max: number, min = 1) =>
  z
    .string()
    .trim()
    .min(
      min,
      min > 1 ? `${label}: please write at least ${min} characters` : `${label} is required`,
    )
    .max(max, `Keep this under ${max} characters`);
const optional = (max: number) =>
  z.string().trim().max(max, `Keep this under ${max} characters`).default('');
const choice = <T extends readonly [string, ...string[]]>(values: T, message: string) =>
  z.enum(values, { error: message });
const optionalChoice = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .union([z.literal(''), z.enum(values)])
    .default('')
    .transform((v) => v || null);
const mustAccept = (message: string) => z.literal(true, { error: message });

export const Email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email('Enter a valid email address, such as name@example.com'));

/** Accepts common ways of typing a number and stores E.164. Ten digits are assumed Indian. */
export const Mobile = z
  .string()
  .trim()
  .transform((raw, ctx) => {
    const compact = raw.replace(/[\s().-]/g, '');
    const indian = /^(?:\+91|91|0)?([6-9]\d{9})$/.exec(compact);
    if (indian) return `+91${indian[1]}`;
    if (/^\+(?!91)[1-9]\d{7,14}$/.test(compact)) return compact;
    ctx.addIssue({
      code: 'custom',
      message: 'Enter a 10-digit Indian mobile number, or include the country code (+…)',
    });
    return z.NEVER;
  });

const aboutYouFields = z.object({
  fullName: required('Full name', 120, 2),
  email: Email,
  mobile: Mobile,
  city: required('City', 80),
  state: choice(INDIAN_STATES, 'Choose your state'),
  ageGroup: choice(AGE_GROUPS, 'Choose your age group'),
  currentProfile: choice(CURRENT_PROFILES, 'Choose what describes you best'),
  guardianName: optional(120),
  guardianEmail: z.string().trim().toLowerCase().max(254).default(''),
});

type AboutYouFields = z.infer<typeof aboutYouFields>;

function checkGuardian(
  value: Pick<AboutYouFields, 'ageGroup' | 'email' | 'guardianName' | 'guardianEmail'>,
  ctx: z.RefinementCtx,
) {
  if (value.ageGroup !== MINOR_AGE_GROUP) return;
  if (value.guardianName.length < 2) {
    ctx.addIssue({
      code: 'custom',
      path: ['guardianName'],
      message: 'Enter your parent or guardian’s name',
    });
  }
  if (!z.email().safeParse(value.guardianEmail).success) {
    ctx.addIssue({
      code: 'custom',
      path: ['guardianEmail'],
      message: 'Enter your parent or guardian’s email address',
    });
  } else if (value.guardianEmail === value.email) {
    ctx.addIssue({
      code: 'custom',
      path: ['guardianEmail'],
      message: 'Use your parent or guardian’s own email address, not yours',
    });
  }
}

const aboutIdeaFields = z.object({
  ideaName: required('Idea name', 120, 2),
  ideaDescription: required('Description', 1500, 20),
  problemStatement: required('Problem', 1500, 10),
  targetAudience: z
    .array(z.enum(TARGET_AUDIENCES))
    .min(1, 'Choose at least one')
    .max(TARGET_AUDIENCES.length),
  beneficiaries: optional(800),
  proposedSolution: required('Solution', 1500, 10),
  ventureStage: choice(VENTURE_STAGES, 'Choose your current stage'),
  industryCategory: choice(INDUSTRY_CATEGORIES, 'Choose a category'),
  revenueModel: optionalChoice(REVENUE_MODELS),
  teamStatus: optionalChoice(TEAM_STATUSES),
  capabilitiesNeeded: optional(800),
  supportNeeded: z.array(z.enum(SUPPORT_OPTIONS)).max(SUPPORT_OPTIONS.length).default([]),
  expectations: optional(800),
});

const consentFields = z.object({
  consentAccurate: mustAccept('Please confirm the information is accurate'),
  consentContact: mustAccept('We need this to reply to you about your idea'),
  consentPrivacy: mustAccept('Please read and agree to the Privacy Policy'),
  consentNoGuarantee: mustAccept('Please confirm you understand this'),
  consentMarketing: z.boolean().default(false),
});

/** One schema per step, so the browser checks exactly what the server will check. */
export const IDEA_STEPS = [
  aboutYouFields.superRefine(checkGuardian),
  aboutIdeaFields,
  consentFields,
] as const;

export const IdeaSubmission = aboutYouFields
  .extend(aboutIdeaFields.shape)
  .extend(consentFields.shape)
  .extend({
    /** Generated once per form, so a double click or retry cannot create two submissions. */
    clientToken: z.uuid(),
  })
  .superRefine(checkGuardian)
  .transform((v) => {
    const minor = v.ageGroup === MINOR_AGE_GROUP;
    return {
      ...v,
      guardianName: minor ? v.guardianName : '',
      guardianEmail: minor ? v.guardianEmail : '',
      // Children are never added to marketing lists, whatever was ticked.
      consentMarketing: minor ? false : v.consentMarketing,
      guardianConsent: minor ? ('pending' as const) : ('not_required' as const),
    };
  });
export type IdeaSubmission = z.infer<typeof IdeaSubmission>;

export const GuideBuyer = z.object({
  fullName: required('Full name', 120, 2),
  email: Email,
  mobile: Mobile,
  acceptTerms: mustAccept('Please accept the terms and refund policy'),
  product: z.enum(PRODUCT_CODES).default(GUIDE.productCode),
});

export const PaymentConfirmation = z.object({
  razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]{6,40}$/),
  razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]{6,40}$/),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

/** The I2II spec's nine events, plus the Idea Bank's two. The server records the rest itself; browsers may send only these. */
export const BROWSER_EVENTS = [
  'i2ii_page_view',
  'share_idea_clicked',
  'idea_form_started',
  'guide_purchase_clicked',
  'idea_bank_viewed',
  'idea_bank_purchase_clicked',
] as const;
export const SERVER_EVENTS = [
  'idea_form_completed',
  'payment_initiated',
  'payment_success',
  'payment_failed',
  'guide_downloaded',
] as const;
export const I2II_EVENTS = [...BROWSER_EVENTS, ...SERVER_EVENTS] as const;
export type I2iiEvent = (typeof I2II_EVENTS)[number];
export const BrowserEvent = z.object({ name: z.enum(BROWSER_EVENTS) });

/** field name → first message, for showing next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    out[key] ??= issue.message;
  }
  return out;
}

export const ADMIN_PAGE_SIZE = 25;

const filterText = z
  .string()
  .trim()
  .max(120)
  .optional()
  .catch(undefined)
  .transform((v) => v || undefined);
const filterOf = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values).optional().catch(undefined);

/** Validates the admin list's query string. Unknown values are ignored, never passed on. */
export const AdminIdeaQuery = z.object({
  q: filterText,
  category: filterOf(INDUSTRY_CATEGORIES),
  stage: filterOf(VENTURE_STAGES),
  city: filterText,
  state: filterOf(INDIAN_STATES),
  status: filterOf(SUBMISSION_STATUSES),
  guide: filterOf(['bought', 'not_bought'] as const),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export type AdminIdeaQuery = z.infer<typeof AdminIdeaQuery>;

export const PAYMENT_STATUSES = ['created', 'failed', 'paid', 'refunded'] as const;
export const AdminPurchaseQuery = z.object({
  q: filterText,
  status: filterOf(PAYMENT_STATUSES),
  idea: filterOf(['submitted', 'not_submitted'] as const),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export type AdminPurchaseQuery = z.infer<typeof AdminPurchaseQuery>;
