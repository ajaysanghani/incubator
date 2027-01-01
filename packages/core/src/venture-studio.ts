import { z } from 'zod';

/** Forms for Bharat SaSarjan (/bharat-sasarjan): option lists and validation. */

/** The 20 venture types from the SaSarjan 200 business ideas deck, easiest to toughest. */
export const VENTURE_TYPES = [
  'Everyday Neighbourhood',
  'Home & Micro',
  'Franchise & Dealership',
  'Modern Traditional',
  'Rural & Cooperative',
  'Productised Service',
  'Skilling & Training',
  'D2C Consumer Brand',
  'Creator & Community',
  'Social Enterprise',
  'Tech-enabled Service',
  'Marketplace',
  'SaaS for Bharat',
  'Fintech & Embedded Finance',
  'Make in India Manufacturing',
  'Infrastructure',
  'Category-creating',
  'Disruptive Model',
  'Deep-tech',
  'Moonshot',
] as const;

export const STUDIO_TRACKS = ['Incubation', 'Acceleration (Traction)'] as const;
export const STUDIO_COHORTS = [
  'XR/VR/AR & Gaming',
  'Cybersecurity',
  'DeepTech',
  'Quantum',
  'Higher Education',
  'Cancer Care',
  'Logistics',
  'Agriculture',
  'Another technology or sector',
] as const;
export const NOT_SURE = 'Not sure yet';
export const TEAM_SIZES = ['Just me', '2', '3 to 5', '6 to 10', 'More than 10'] as const;
export const WEBINAR_ROLES = [
  'Student',
  'Founder or early-stage team',
  'Working professional',
  'Expert or mentor',
  'Funder or investor',
  'Other',
] as const;
export const JOIN_AS = ['Panelist', 'Mentor', 'Funder', 'Partner', 'Collaborator'] as const;

/** Forms sent sooner than this after the page loads are treated as spam. */
export const STUDIO_MIN_FILL_MS = 3000;

const text = (max: number, label: string) =>
  z
    .string({ error: `Please add ${label}.` })
    .trim()
    .min(1, `Please add ${label}.`)
    .max(max, `Please keep this under ${max} characters.`);
const optionalText = (max: number) =>
  z.string().trim().max(max, `Please keep this under ${max} characters.`).default('');
const optionalUrl = z
  .string()
  .trim()
  .max(300, 'Please keep this under 300 characters.')
  .refine((v) => v === '' || /^https?:\/\/\S+\.\S+/.test(v), {
    message: 'Please enter a full link starting with https://',
  })
  .default('');
const choice = <T extends readonly [string, ...string[]]>(options: T, message: string) =>
  z.enum(options, { error: message });

const contact = {
  name: text(120, 'your name'),
  // Notion rejects email values longer than 200 characters.
  email: z
    .string({ error: 'Please add your email address.' })
    .trim()
    .min(1, 'Please add your email address.')
    .max(200, 'Please check your email address.')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please check your email address.'),
  city: optionalText(80),
  // Where the visitor came from, for the team's lead notes. Not shown in the form.
  page: optionalText(300),
  referrer: optionalText(300),
};
const phone = z
  .string()
  .trim()
  .max(20, 'Please check your phone number.')
  .refine((v) => v === '' || /^[+\d][\d\s-]{6,}$/.test(v), {
    message: 'Please check your phone number.',
  })
  .default('');

export const StudioApplication = z.object({
  kind: z.literal('apply'),
  ...contact,
  phone: phone.refine((v) => v !== '', { message: 'Please add a phone number for your 1-to-1.' }),
  track: choice(STUDIO_TRACKS, 'Please choose a track.'),
  cohort: choice(STUDIO_COHORTS, 'Please choose a cohort.'),
  ventureType: choice([...VENTURE_TYPES, NOT_SURE], 'Please choose a venture type.'),
  ventureName: optionalText(120),
  idea: z
    .string({ error: 'Please tell us what problem you are solving.' })
    .trim()
    .min(20, 'Please tell us a little more (at least 20 characters).')
    .max(3000, 'Please keep this under 3,000 characters.'),
  teamSize: choice(TEAM_SIZES, 'Please choose your team size.'),
  organisation: optionalText(160),
  link: optionalUrl,
});

export const WebinarRegistration = z.object({
  kind: z.literal('webinar'),
  ...contact,
  phone,
  role: choice(WEBINAR_ROLES, 'Please choose what describes you best.'),
  interest: z.union([z.enum(STUDIO_COHORTS), z.literal('')]).default(''),
});

export const PanelistInterest = z.object({
  kind: z.literal('join'),
  ...contact,
  phone,
  joinAs: z.array(z.enum(JOIN_AS)).min(1, 'Please choose at least one way to join.'),
  organisation: text(160, 'your organisation and role'),
  expertise: text(300, 'your area of expertise'),
  linkedin: optionalUrl,
  message: optionalText(2000),
});

export const StudioSubmission = z.discriminatedUnion('kind', [
  StudioApplication,
  WebinarRegistration,
  PanelistInterest,
]);
export type StudioSubmission = z.infer<typeof StudioSubmission>;
export type StudioFormKind = StudioSubmission['kind'];

/** The value of the Type column in the shared Notion submissions database. */
export function studioSubmissionType(s: StudioSubmission): string {
  if (s.kind === 'apply') {
    return s.track === 'Incubation' ? 'Incubation Application' : 'Acceleration Application';
  }
  return s.kind === 'webinar' ? 'Webinar Registration' : 'Panelist or CoCreator';
}

/** Plain-text summary of the answers, for the Message column. */
export function studioSubmissionMessage(s: StudioSubmission): string {
  const lines: string[] = ['Bharat SaSarjan, Cohort 1'];
  const add = (label: string, value: string) => value && lines.push(`${label}: ${value}`);
  add('City', s.city);
  if (s.kind === 'apply') {
    add('Track', s.track);
    add('Cohort', s.cohort);
    add('Venture type', s.ventureType);
    add('Venture name', s.ventureName);
    add('Team size', s.teamSize);
    add('College or organisation', s.organisation);
    add('Link', s.link);
    lines.push('', s.idea);
  } else if (s.kind === 'webinar') {
    add('Webinar', '20 Jan 2027');
    add('Describes them', s.role);
    add('Most interested in', s.interest);
  } else {
    add('Join as', s.joinAs.join(', '));
    add('Organisation and role', s.organisation);
    add('Expertise', s.expertise);
    add('LinkedIn', s.linkedin);
    if (s.message) lines.push('', s.message);
  }
  lines.push(
    '',
    '— Lead source —',
    `Page: ${s.page || 'unknown'}`,
    `Referrer: ${s.referrer || 'none'}`,
  );
  return lines.join('\n');
}
