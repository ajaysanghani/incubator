import { describe, expect, it } from 'vitest';
import {
  StudioSubmission,
  studioSubmissionMessage,
  studioSubmissionType,
  VENTURE_TYPES,
} from './venture-studio';

const application = {
  kind: 'apply',
  name: 'Asha Rao',
  email: 'asha@example.com',
  phone: '+91 98765 43210',
  track: 'Incubation',
  cohort: 'Logistics',
  ventureType: 'Marketplace',
  idea: 'Shared cold boxes for vegetable vendors in one ward.',
  teamSize: '3 to 5',
};

describe('Venture SaSarjan Studio forms', () => {
  it('lists 20 distinct venture types', () => {
    expect(new Set(VENTURE_TYPES).size).toBe(20);
  });

  it('accepts a complete application and names its Notion type', () => {
    const parsed = StudioSubmission.parse(application);
    expect(studioSubmissionType(parsed)).toBe('Incubation Application');
    expect(studioSubmissionMessage(parsed)).toContain('Cohort: Logistics');
  });

  it('needs a phone number for an application but not for the webinar', () => {
    expect(StudioSubmission.safeParse({ ...application, phone: '' }).success).toBe(false);
    const webinar = StudioSubmission.parse({
      kind: 'webinar',
      name: 'Ravi',
      email: 'ravi@example.com',
      role: 'Student',
    });
    expect(studioSubmissionType(webinar)).toBe('Webinar Registration');
  });

  it('explains a missing answer in plain words', () => {
    const result = StudioSubmission.safeParse({ kind: 'apply', name: 'Asha' });
    expect(result.success).toBe(false);
    const messages = result.error!.issues.map((i) => i.message).join(' ');
    expect(messages).not.toMatch(/Invalid input|expected/);
  });

  it('rejects unknown options and bad links', () => {
    expect(StudioSubmission.safeParse({ ...application, cohort: 'Space' }).success).toBe(false);
    expect(
      StudioSubmission.safeParse({ ...application, link: 'javascript:alert(1)' }).success,
    ).toBe(false);
  });

  it('needs at least one way to join for panelists', () => {
    const join = {
      kind: 'join',
      name: 'Meera',
      email: 'meera@example.com',
      organisation: 'Founder, Acme',
      expertise: 'Cold chain',
      joinAs: [],
    };
    expect(StudioSubmission.safeParse(join).success).toBe(false);
    const ok = StudioSubmission.parse({ ...join, joinAs: ['Panelist', 'Mentor'] });
    expect(studioSubmissionType(ok)).toBe('Panelist or CoCreator');
  });
});
