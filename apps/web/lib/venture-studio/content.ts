import { z } from 'zod';

/** Copy and data for /venture-sasarjan-studio and its cohort pages. */

export const STUDIO_PATH = '/venture-sasarjan-studio';

export const COHORT_SLUGS = ['logistics', 'health', 'education'] as const;
export const cohortSlug = z.enum(COHORT_SLUGS);
export type CohortSlug = z.infer<typeof cohortSlug>;

export interface WhyFact {
  stat: string;
  text: string;
  source: string;
  url: string;
}

export interface Cohort {
  slug: CohortSlug;
  name: string;
  /** Text-safe colour on white (WCAG AA with white text too). */
  color: string;
  lead: string;
  role: string;
  /** Path under /public, or null to show initials until a photo is supplied. */
  photo: string | null;
  initials: string;
  line: string;
  bio: string;
  intro: string;
  why: WhyFact[];
  problems: string[];
  incubationExample: string;
  accelerationExample: string;
}

export const STUDIO_COLOR = '#b5400c';

export const COHORTS: Record<CohortSlug, Cohort> = {
  logistics: {
    slug: 'logistics',
    name: 'Logistics',
    color: '#0e7c86',
    lead: 'Tamil Rajan',
    role: 'Co-founder, Cloudhandz',
    photo: '/venture-studio/tamil-rajan.jpg',
    initials: 'TR',
    line: '35+ years in express logistics, e-commerce supply chain and aviation.',
    bio: 'Mumbai-based logistics and supply chain veteran with 35+ years in express logistics, e-commerce supply chain and aviation. Co-founder of Cloudhandz, earlier co-founded LexCare Global. ISO-certified auditor, IATA Dangerous Goods practitioner, trained in Six Sigma, Kaizen and 5S. Has mentored 20+ startups, one a unicorn, and advises CEOs and leadership teams.',
    intro:
      'Goods move from farms, factories and warehouses to every home and shop in India. Help us make that journey cheaper, faster and cleaner.',
    why: [
      {
        stat: '7.97%',
        text: 'of India’s GDP is spent on logistics, according to the first official assessment, prepared by NCAER for DPIIT.',
        source: 'PIB, 20 Sep 2025',
        url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2168995',
      },
      {
        stat: '13–14%',
        text: 'was the figure commonly quoted before. It came from outside studies and partial data, so founders now have a measured baseline to beat.',
        source: 'PIB, 20 Sep 2025',
        url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2168995',
      },
      {
        stat: '2022',
        text: 'is when India launched its National Logistics Policy. The new cost assessment is part of tracking how well goods move.',
        source: 'PIB, 20 Sep 2025',
        url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2168995',
      },
    ],
    problems: [
      'Last-mile delivery in smaller towns and villages',
      'Cold chain for fruit, vegetables, dairy and medicines',
      'Freight matching for small truck owners and fleets',
      'Warehousing that small manufacturers and shops can afford',
      'Returns and reverse logistics for online sellers',
      'Safe handling and paperwork for dangerous goods',
      'Electric and cleaner freight for city deliveries',
      'Shipment tracking for small exporters and traders',
    ],
    incubationExample:
      'A student team testing shared cold boxes for vegetable vendors in one Mumbai ward.',
    accelerationExample:
      'A delivery startup already serving neighbourhood stores in one city, ready to open a second.',
  },
  health: {
    slug: 'health',
    name: 'Health',
    color: '#c4344c',
    lead: 'Dr. Shivam Singla',
    role: 'Medical oncologist, Mumbai',
    photo: '/venture-studio/shivam-singla.jpg',
    initials: 'SS',
    line: 'Medical oncologist who has treated 20,000+ cancer patients.',
    bio: 'Consultant in Medical Oncology, Hematology and Transplant at S.L. Raheja Hospital (a Fortis associate), Mumbai. MD, DNB Medical Oncology, MRCP (SCE) UK. Has treated 20,000+ cancer patients.',
    intro:
      'Care in India often depends on where a family lives and whom they know. Help us bring good care closer to every family, from first screening to recovery.',
    why: [
      {
        stat: '14.6 lakh',
        text: 'estimated new cancer cases in India in 2022 (14,61,427), according to ICMR’s National Cancer Registry Programme.',
        source: 'PIB, 28 Jul 2023',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1943656',
      },
    ],
    problems: [
      'Early screening and detection that reaches small towns',
      'Guiding patients and families through treatment, visits and costs',
      'Care at home, including palliative and recovery support',
      'Getting the right medicines on time, and taking them correctly',
      'Diagnostic tests and sample collection closer to home',
      'Simple health records that families can carry and share',
      'Support for caregivers, who carry much of the load',
      'Health information in Indian languages that people trust',
    ],
    incubationExample:
      'A team building a WhatsApp guide that helps families plan cancer treatment visits.',
    accelerationExample:
      'A home sample-collection service with paying customers, growing into nearby towns.',
  },
  education: {
    slug: 'education',
    name: 'Education',
    color: '#2f55d4',
    lead: 'Prof. David Wittenberg',
    role: 'Chief Innovation Officer, 10xGrowth',
    photo: '/venture-studio/david-wittenberg.jpg',
    initials: 'DW',
    line: '50+ years across industry and academia in the US and India.',
    bio: 'Chief Innovation Officer at 10xGrowth. 50+ years across industry and academia in the US and India; former Professor of Entrepreneurial Innovation in Mumbai; founder of University 4.0 for professors and administrators. Has advised Reliance, Tata Sons, Accenture, Nestlé and SAP on strategy, innovation and Design Thinking.',
    intro:
      'Millions of young Indians are in college, and many more want to be. Help us make learning lead to real skills, real work and real confidence.',
    why: [
      {
        stat: '4.33 crore',
        text: 'students were enrolled in higher education in India in 2021-22.',
        source: 'PIB, 25 Jan 2024 (AISHE 2021-22)',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1999713',
      },
      {
        stat: '28.4',
        text: 'was the gross enrolment ratio for ages 18 to 23 that year. Fewer than 3 in 10 young people in that age group were in higher education.',
        source: 'PIB, 25 Jan 2024 (AISHE 2021-22)',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1999713',
      },
      {
        stat: '50%',
        text: 'is the enrolment ratio that the National Education Policy 2020 aims for by 2035.',
        source: 'PIB factsheet, 30 Aug 2026',
        url: 'https://pib.gov.in/FactsheetDetails.aspx?Id=150983',
      },
    ],
    problems: [
      'Skills that make college students ready for work',
      'Training and support for teachers and professors',
      'Learning in Indian languages',
      'Career guidance for first-generation students',
      'Good, low-cost learning in smaller towns',
      'Tools that help colleges run better',
      'Project-based and design-thinking learning',
      'Fair, useful ways to assess what students can do',
    ],
    incubationExample:
      'Students prototyping a career-guidance kit in Marathi for first-generation college students.',
    accelerationExample:
      'A teacher-training platform with paying colleges, ready to expand to more states.',
  },
};

export const PANEL_SIZE = 5;

/** The 20 venture types from the SaSarjan 200 business ideas deck, easiest to toughest. */
export const VENTURE_LEVELS = [
  {
    name: 'Simple',
    note: 'Easy to start, local customers',
    types: [
      'Everyday Neighbourhood',
      'Home & Micro',
      'Franchise & Dealership',
      'Modern Traditional',
      'Rural & Cooperative',
    ],
  },
  {
    name: 'Repeatable',
    note: 'A model you can run again and again',
    types: [
      'Productised Service',
      'Skilling & Training',
      'D2C Consumer Brand',
      'Creator & Community',
      'Social Enterprise',
    ],
  },
  {
    name: 'Scalable',
    note: 'Built to grow across cities',
    types: [
      'Tech-enabled Service',
      'Marketplace',
      'SaaS for Bharat',
      'Fintech & Embedded Finance',
      'Make in India Manufacturing',
    ],
  },
  {
    name: 'Frontier',
    note: 'Hard problems, big outcomes',
    types: ['Infrastructure', 'Category-creating', 'Disruptive Model', 'Deep-tech', 'Moonshot'],
  },
] as const;

/** Cohort 1, January to June 2027. `start` and `span` are in months from 1 January. */
export const TIMELINE = [
  { label: 'Applications open', when: '1 Jan to 31 Mar 2027', start: 0, span: 3 },
  { label: 'Launch webinar', when: '20 Jan 2027', start: 19 / 31, span: 0 },
  { label: 'Panel sessions and mentoring', when: 'Apr to May 2027', start: 3, span: 2 },
  { label: 'Demo Day', when: 'June 2027', start: 5, span: 1 },
] as const;
export const TIMELINE_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] as const;

export const APPLICATION_FEE = '₹499';

export const APPLICANT_GETS = [
  ['30-minute 1-to-1', 'A one-to-one consultation on your idea or venture.'],
  ['Founder toolkit', 'A pitch template and a business model canvas.'],
  ['Webinar recording', 'The full 20 January launch session, to watch again.'],
] as const;

/** Calls to action. A CTA with `href: null` renders as "opening soon" instead of a link. */
export const CTAS = {
  webinar: { label: 'Register for the 20 Jan webinar', href: `${STUDIO_PATH}/webinar` },
  incubation: { label: 'Apply for Incubation', href: `${STUDIO_PATH}/apply?track=incubation` },
  acceleration: {
    label: 'Apply for Acceleration',
    href: `${STUDIO_PATH}/apply?track=acceleration`,
  },
  panelist: { label: 'Join as a panelist or CoCreator', href: `${STUDIO_PATH}/join` },
} satisfies Record<string, { label: string; href: string | null }>;

export const FAQ = [
  [
    'Who can apply?',
    'Founders and teams from anywhere in India: students, working professionals and early-stage founders. You need an idea worth building, or a venture that is already running.',
  ],
  [
    'What does the ₹499 application fee cover?',
    'Every applicant gets a 30-minute 1-to-1 consultation, a founder toolkit with a pitch template and a business model canvas, and the recording of the 20 January launch webinar.',
  ],
  [
    'Should I apply for Incubation or Acceleration?',
    'If you don’t have paying customers yet, choose Incubation. If you have customers or revenue, choose Acceleration. Not sure? Pick the closer one and we’ll talk it through in your 1-to-1.',
  ],
  [
    'My idea isn’t in Logistics, Health or Education. Can I still apply?',
    'Yes. Tag the venture type that fits you best. New cohorts open as their panels form, and you can also propose a cohort.',
  ],
  [
    'Is this a competition?',
    'It’s a pitch-and-grow programme. The panel listens, asks good questions, mentors you and backs the teams that are ready. Every team gets honest feedback, whether or not it reaches Demo Day.',
  ],
  [
    'How are teams chosen for Demo Day?',
    'The panel looks at the progress each team makes during the panel sessions and mentoring from April to May.',
  ],
  [
    'What happens at Demo Day?',
    'In June 2027, selected teams present to our Ecosystem of CoCreators: collaborators, funders, mentors and partners. It’s a chance to start funding conversations, pilots and partnerships.',
  ],
  [
    'How can I join as a panelist or CoCreator?',
    'Each cohort grows to a panel of 5 experts, and we welcome funders, partners and mentors too. Use the “Join as a panelist or CoCreator” form.',
  ],
] as const;
