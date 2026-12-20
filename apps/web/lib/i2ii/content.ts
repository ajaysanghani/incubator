/** Copy for /i2ii. Plain data, so the page and its structured data always say the same thing. */

export const STAGES = [
  {
    name: 'Ideate',
    what: 'Identify an idea, an opportunity or an unsolved problem.',
    start: 'something keeps bothering you and you think it could be better.',
  },
  {
    name: 'Investigate',
    what: 'Research the problem, the people it affects, customers and existing alternatives.',
    start: 'you have an idea but have not spoken to the people it is for.',
  },
  {
    name: 'Innovate',
    what: 'Design, prototype and validate possible solutions.',
    start: 'you know the problem is real and need to find what solves it.',
  },
  {
    name: 'Incubate',
    what: 'Develop the team, business model, MVP and operating blueprint.',
    start: 'people want your prototype and you need to build a venture around it.',
  },
  {
    name: 'Initiate',
    what: 'Launch, win your first customers and earn early revenue.',
    start: 'your product is ready and nobody is paying for it yet.',
  },
  {
    name: 'Institutionalise',
    what: 'Put systems, governance, processes and capabilities in place.',
    start: 'you are earning, but everything still depends on you.',
  },
  {
    name: 'Impact & Inspire',
    what: 'Measure outcomes, scale responsibly and inspire others.',
    start: 'your venture runs well and you want it to matter more widely.',
  },
] as const;

export const AUDIENCES = [
  ['Idea holders', 'You have an idea but don’t know where to start.'],
  ['Aspiring entrepreneurs', 'You want to build your first startup or enterprise.'],
  [
    'Students and young innovators',
    'You want to solve real problems and explore entrepreneurship.',
  ],
  ['Working professionals', 'You are considering a venture alongside or after your career.'],
  [
    'Researchers and innovators',
    'You have knowledge or technology that deserves commercial or social use.',
  ],
  ['Existing entrepreneurs', 'You are exploring a new product, market or line of business.'],
  [
    'Social entrepreneurs',
    'You want financially sustainable answers to social and environmental problems.',
  ],
  ['Potential co-founders', 'You want to join a promising idea and contribute what you do well.'],
] as const;

export const MODULES = [
  ['Understanding entrepreneurship', 'Self-assessment checklist'],
  ['Problem discovery and opportunity', 'Problem discovery worksheet'],
  ['Solution design and validation', 'Solution validation checklist'],
  ['Founder and team formation', 'Compatibility checklist, skills matrix and role templates'],
  ['Business model and financial planning', 'Financial planning worksheet'],
  ['Legal entity and compliance in India', 'What applies to you, and when'],
  ['Technology and product readiness', 'Technology readiness checklist'],
  ['Branding, marketing and first customers', 'Go-to-market worksheet'],
  ['Funding and financial resources', 'Investor readiness basics'],
  ['Founder readiness', 'Master checklist across 16 areas'],
  ['Your first 90 days', 'Weekly progress tracker'],
  ['Useful resources and next steps', 'Official Indian portals'],
] as const;

export const ENGAGEMENT = [
  ['You share your idea', 'You get a reference number and a confirmation email.'],
  [
    'You prepare, if you like',
    `The ₹99 guide helps you work through the basics at your own pace. It is optional and does not affect how we read your idea.`,
  ],
  [
    'We review your idea',
    'Our team looks at the opportunity, what is missing and what support would help.',
  ],
  ['We talk', 'Where we see a fit, we invite you to an exploratory conversation.'],
  [
    'Pre-incubation',
    'Structured support with validation, research, team, business model, compliance and MVP planning.',
  ],
  ['Incubation', 'Ventures that are ready may be invited into the incubation programme.'],
] as const;

export const FAQS = [
  {
    q: 'Do I need a business plan to share my idea?',
    a: 'No. A few sentences about the problem, who has it and what you would like to build are enough.',
  },
  {
    q: 'Will you own my idea, or a share of it?',
    a: 'No. Submitting the form does not transfer ownership of your idea to us. Please leave out trade secrets, patent-sensitive details and source code; describe the opportunity, not the confidential parts.',
  },
  {
    q: 'Does sharing an idea guarantee incubation or funding?',
    a: 'No. We read every idea, but a submission does not guarantee acceptance, incubation or funding.',
  },
  {
    q: 'Do I have to buy the guide?',
    a: 'No. The guide is optional. Buying it does not improve or reduce your chances.',
  },
  {
    q: 'How do I get the guide after paying?',
    a: 'A download button appears as soon as the payment is confirmed, and we email you the link as well. If you lose it, you can request a new link with the email address you used.',
  },
  {
    q: 'Is the guide legal, tax or financial advice?',
    a: 'No. It is educational. Laws, thresholds and procedures change, so check what applies to you with a qualified chartered accountant, company secretary or lawyer before acting.',
  },
  {
    q: 'I am under 18. Can I take part?',
    a: 'Yes, with a parent or guardian’s consent. The form asks for their email address, and we will not follow up with you until they agree.',
  },
] as const;

export const SEO = {
  title: 'I2II — Idea to Income & Impact | Startup Pre-Incubation & Incubation',
  description:
    'Have a startup idea? Discover the I2II journey, share your idea and get a practical Pre-Incubation Knowledge & Checklist to prepare for entrepreneurship.',
} as const;
