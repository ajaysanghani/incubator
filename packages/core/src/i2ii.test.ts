import { describe, expect, it } from 'vitest';
import {
  AdminIdeaQuery,
  BrowserEvent,
  fieldErrors,
  GuideBuyer,
  IDEA_STEPS,
  IdeaSubmission,
  Mobile,
  PaymentConfirmation,
} from './i2ii';

const valid = {
  fullName: ' Asha Rao ',
  email: 'Asha@Example.com',
  mobile: '98765 43210',
  city: 'Pune',
  state: 'Maharashtra',
  ageGroup: '22–30',
  currentProfile: 'Student',
  ideaName: 'Compost loop',
  ideaDescription: 'Neighbourhood composting run by residents.',
  problemStatement: 'Wet waste goes to landfill.',
  targetAudience: ['Communities'],
  proposedSolution: 'Shared composting units.',
  ventureStage: 'Just an idea',
  industryCategory: 'Climate and Environment',
  consentAccurate: true,
  consentContact: true,
  consentPrivacy: true,
  consentNoGuarantee: true,
  clientToken: '7b0c1c9e-6f0f-4a52-9d0c-0d9b5f1f2a11',
};

describe('IdeaSubmission', () => {
  it('normalises contact details and fills optional fields', () => {
    const out = IdeaSubmission.parse(valid);
    expect(out).toMatchObject({
      fullName: 'Asha Rao',
      email: 'asha@example.com',
      mobile: '+919876543210',
      revenueModel: null,
      supportNeeded: [],
      consentMarketing: false,
      guardianConsent: 'not_required',
    });
  });

  it.each(['consentAccurate', 'consentContact', 'consentPrivacy', 'consentNoGuarantee'])(
    'requires %s',
    (field) => {
      const result = IdeaSubmission.safeParse({ ...valid, [field]: false });
      expect(result.success).toBe(false);
      expect(fieldErrors(result.error!)).toHaveProperty(field);
    },
  );

  it('asks under-18s for a guardian who is someone else', () => {
    const minor = { ...valid, ageGroup: 'Below 18' };
    const missing = IdeaSubmission.safeParse(minor);
    expect(Object.keys(fieldErrors(missing.error!))).toEqual(['guardianName', 'guardianEmail']);
    const same = IdeaSubmission.safeParse({
      ...minor,
      guardianName: 'Meera Rao',
      guardianEmail: 'asha@example.com',
    });
    expect(fieldErrors(same.error!).guardianEmail).toMatch(/not yours/);
  });

  it('holds under-18s for guardian consent and never opts them into marketing', () => {
    const out = IdeaSubmission.parse({
      ...valid,
      ageGroup: 'Below 18',
      guardianName: 'Meera Rao',
      guardianEmail: 'meera@example.com',
      consentMarketing: true,
    });
    expect(out.guardianConsent).toBe('pending');
    expect(out.consentMarketing).toBe(false);
  });

  it('drops guardian details for adults', () => {
    const out = IdeaSubmission.parse({ ...valid, guardianName: 'X Y', guardianEmail: 'x@y.in' });
    expect(out.guardianEmail).toBe('');
  });

  it('checks each step alone', () => {
    expect(IDEA_STEPS[0].safeParse(valid).success).toBe(true);
    expect(IDEA_STEPS[1].safeParse({}).success).toBe(false);
    expect(IDEA_STEPS[2].safeParse(valid).success).toBe(true);
  });
});

describe('Mobile', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['+91 98765-43210', '+919876543210'],
    ['09876543210', '+919876543210'],
    ['+1 (415) 555-0100', '+14155550100'],
  ])('accepts %s', (input, expected) => expect(Mobile.parse(input)).toBe(expected));
  it.each(['12345', '1234567890', '+9112345', 'abc', ''])('rejects %j', (input) =>
    expect(Mobile.safeParse(input).success).toBe(false),
  );
});

describe('other untrusted input', () => {
  it('requires accepted terms to buy', () => {
    expect(GuideBuyer.safeParse({ ...valid, acceptTerms: false }).success).toBe(false);
  });
  it('rejects malformed payment confirmations', () => {
    expect(
      PaymentConfirmation.safeParse({
        razorpay_order_id: 'order_x/../y',
        razorpay_payment_id: 'pay_ABCDEFGH',
        razorpay_signature: 'a'.repeat(64),
      }).success,
    ).toBe(false);
  });
  it('does not let browsers report payment events', () => {
    expect(BrowserEvent.safeParse({ name: 'payment_success' }).success).toBe(false);
  });
  it('ignores unknown admin filters', () => {
    expect(AdminIdeaQuery.parse({ stage: 'nope', page: '-3', q: '  ' })).toMatchObject({
      stage: undefined,
      page: 1,
      q: undefined,
    });
  });
});
