import { z } from 'zod';

/** Copy and data for /bharat-sasarjan and its cohort pages. */

export const STUDIO_PATH = '/bharat-sasarjan';
export const STUDIO_NAME = 'Bharat SaSarjan';

/** Where these pages used to live. Everything under it redirects here (see next.config.ts). */
export const OLD_STUDIO_PATH = '/venture-sasarjan-studio';

/** Horizontals are technologies that serve every sector; verticals are the sectors themselves. */
export const HORIZONTAL_SLUGS = ['xr-gaming', 'cybersecurity', 'deeptech', 'quantum'] as const;
export const VERTICAL_SLUGS = [
  'higher-education',
  'cancer-care',
  'logistics',
  'agriculture',
] as const;
export const COHORT_SLUGS = [...HORIZONTAL_SLUGS, ...VERTICAL_SLUGS] as const;
export const cohortSlug = z.enum(COHORT_SLUGS);
export type CohortSlug = z.infer<typeof cohortSlug>;

/** Cohort names used in earlier links, redirected permanently to the current ones. */
export const OLD_COHORT_SLUGS: Record<string, CohortSlug> = {
  'logistics-tamil-rajan': 'logistics',
  health: 'cancer-care',
  'health-shivam-singla': 'cancer-care',
  education: 'higher-education',
  'education-david-wittenberg': 'higher-education',
};

export const COHORT_GROUPS = [
  {
    id: 'horizontal',
    name: 'Horizontal',
    title: 'Horizontal: technologies that serve every sector',
    text: 'One breakthrough here can be used in farms, hospitals, colleges and warehouses alike.',
    slugs: HORIZONTAL_SLUGS,
  },
  {
    id: 'vertical',
    name: 'Vertical',
    title: 'Vertical: sectors that touch every family',
    text: 'Go deep into one field, with panelists who have spent their careers in it.',
    slugs: VERTICAL_SLUGS,
  },
] as const;

export interface Fact {
  stat: string;
  text: string;
  source: string;
  url: string;
}

/** There is no lead panelist, and the order means nothing. */
export interface Panelist {
  name: string;
  role: string;
  /** Path under /public, or null to show initials until a photo is supplied. */
  photo: string | null;
  initials: string;
  bio: string;
  /** A disclosure readers must not miss, shown in bold under the bio. */
  note?: string;
  linkedin?: string;
}

export interface Opportunity {
  title: string;
  text: string;
  /** Where a factual claim in the text comes from. */
  source?: { label: string; url: string };
}

export interface Cohort {
  slug: CohortSlug;
  name: string;
  /** The field as it reads inside a sentence. */
  topic: string;
  /** Text-safe colour on white (WCAG AA with white text too). */
  color: string;
  /** One line for the cohort's card on the main page. */
  summary: string;
  /** Empty while the panel is forming. */
  panelists: Panelist[];
  intro: string;
  why: Fact[];
  /** Openings for ventures: where one could start. */
  opportunities: Opportunity[];
  /** Outcome challenges: the result we want, never the solution. */
  challenges: string[];
  incubationExample: string;
  accelerationExample: string;
}

export const STUDIO_COLOR = '#b5400c';

/** Why Bharat, why now: shown on the main page. */
export const BHARAT_FACTS: Fact[] = [
  {
    stat: '2.23 lakh',
    text: 'recognised startups in India by 31 March 2026, with more than 23.36 lakh direct jobs.',
    source: 'PIB, 17 Apr 2026',
    url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2253019',
  },
  {
    stat: '₹1 lakh crore',
    text: 'over six years in the national Research, Development and Innovation scheme.',
    source: 'PIB, 11 Feb 2026',
    url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2226469',
  },
  {
    stat: '46.1%',
    text: 'of India’s workforce earns its living from agriculture, so better tools there reach almost half of all workers.',
    source: 'PIB factsheet, 12 Aug 2026',
    url: 'https://pib.gov.in/FactsheetDetails.aspx?Id=150917',
  },
];

/** Who co-creates: what each group brings and what it gains. */
export const STAKEHOLDERS = [
  {
    name: 'Founders and students',
    brings: 'Ideas, energy and first-hand knowledge of the problem',
    gains: 'Mentors, first customers and a route to funding',
  },
  {
    name: 'Experts',
    brings: 'Years of experience and honest guidance',
    gains: 'A hand in ventures that carry their knowledge further',
  },
  {
    name: 'Colleges and researchers',
    brings: 'Talent, labs and research',
    gains: 'A path from research paper to real-world use',
  },
  {
    name: 'Companies',
    brings: 'Real problems, pilots and market access',
    gains: 'Fresh solutions and future partners',
  },
  {
    name: 'Funders',
    brings: 'Capital and networks',
    gains: 'Early sight of ventures shaped with experts',
  },
  {
    name: 'Communities and public bodies',
    brings: 'Local insight, trust and reach',
    gains: 'Solutions designed with them, not only for them',
  },
] as const;

const DD_NEWS_XR = {
  label: 'DD News, 26 Oct 2026',
  url: 'https://ddnews.gov.in/en/beyond-the-screen-how-immersive-technologies-are-reshaping-learning-heritage-and-planning-in-india/',
};

export const COHORTS: Record<CohortSlug, Cohort> = {
  'xr-gaming': {
    slug: 'xr-gaming',
    name: 'XR/VR/AR & Gaming',
    topic: 'XR and gaming',
    summary: 'Learning, healing, training and play in immersive worlds.',
    color: '#7c3aed',
    panelists: [
      {
        name: 'Sanjit Singh',
        role: 'XR developer, Booz Allen Hamilton',
        photo: '/venture-studio/sanjit-singh.jpg',
        initials: 'SS',
        bio: 'XR developer on the physical AI team at Booz Allen Hamilton and a computer science graduate of Rutgers University. Co-founded XBoost, a startup linking exoskeletons with XR for stroke rehabilitation, funded through NSF I-Corps. Then became a Catalyst Fellow with MIT, exploring unmet medical needs in upper-arm stroke rehabilitation, and was the very first undergraduate selected for the prestigious fellowship. Led a project on AR displays for lunar exploration in NASA’s SUITS challenge, and interned with the SUITS team at NASA Johnson Space Center. Has also worked on AR for skull surgery at Hoth Intelligence and XR for eye testing at Johns Hopkins University School of Medicine.',
        linkedin: 'https://www.linkedin.com/in/sanjit-singh-66374b6a',
      },
    ],
    intro:
      'Virtual, augmented and mixed reality let people practise, explore and play in ways a flat screen can’t. Help us build XR and games made in Bharat, for Bharat and the world.',
    why: [
      {
        stat: '$7.82 billion',
        text: 'is the projected size of India’s immersive technology market by 2030, up from about $1.26 billion in 2023.',
        source: DD_NEWS_XR.label,
        url: DD_NEWS_XR.url,
      },
      {
        stat: '51.1 crore',
        text: 'people in India played video games in 2025, and the market crossed $1 billion for the first time.',
        source: 'Niko Partners, via Outlook Respawn, 13 Aug 2026',
        url: 'https://respawn.outlookindia.com/amp/story/gaming/gaming-news/indias-gaming-market-crosses-1b-as-players-diversify',
      },
      {
        stat: '20 lakh',
        text: 'skilled professionals needed by 2030 across animation, visual effects, gaming, comics, XR and related fields.',
        source: 'PIB, 2 Apr 2026',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2248271',
      },
    ],
    opportunities: [
      {
        title: 'Immersive classrooms',
        text: 'Science, history and language lessons students can step into. IIT Madras is already developing AR and VR learning for rural secondary schools.',
        source: DD_NEWS_XR,
      },
      {
        title: 'Health training and rehabilitation',
        text: 'Practice for doctors and nurses without risk to patients, and therapy exercises people want to repeat.',
      },
      {
        title: 'Skills and workplace safety',
        text: 'Rehearsing dangerous or costly tasks, from welding to fire drills, before doing them for real.',
      },
      {
        title: 'Heritage and tourism',
        text: 'Monuments and museums anyone can visit from anywhere. The site museums at Hampi and Nalanda already offer virtual tours on a phone.',
        source: DD_NEWS_XR,
      },
      {
        title: 'Digital twins for cities and industry',
        text: 'Testing a road, factory or building virtually first. India aims to have a National Digital Twin for major urban centres by 2035.',
        source: DD_NEWS_XR,
      },
      {
        title: 'Games with Indian stories',
        text: 'Mobile, PC and console games that draw on our languages, legends and sports, made for players here and abroad.',
      },
      {
        title: 'Games that teach and heal',
        text: 'Play that builds money skills, exam confidence, fitness or mental wellbeing.',
      },
      {
        title: 'Studios, tools and talent',
        text: 'Art, testing and development tools for game and XR makers. ₹250 crore is set aside for creator labs in 15,000 secondary schools and 500 colleges.',
        source: {
          label: 'PIB, 2 Apr 2026',
          url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2248271',
        },
      },
    ],
    challenges: [
      'What can we design so a student in a village school can explore a science lab as freely as one in a big city?',
      'What can we build so workers master dangerous tasks before they ever face the danger?',
      'What can we create so people recovering from a stroke or injury look forward to their daily therapy?',
      'What can we design so a game made in India is loved by players around the world?',
      'What can we build so immersive experiences work well on the phones people already own?',
      'What can we create so India’s monuments and living traditions can be experienced by anyone, anywhere?',
    ],
    incubationExample:
      'A student team aiming to help first-year nursing students feel sure of a procedure before they meet their first patient.',
    accelerationExample:
      'A small game studio with a paying audience in one Indian language, ready to reach players in five more.',
  },
  cybersecurity: {
    slug: 'cybersecurity',
    name: 'Cybersecurity',
    topic: 'cybersecurity',
    summary: 'Safety online for families, small businesses and institutions.',
    color: '#0f5e9c',
    panelists: [],
    intro:
      'Payments, health records and classrooms have all moved online, and so have the criminals. Help us make digital life safe for every family and small business.',
    why: [
      {
        stat: '29.4 lakh',
        text: 'cyber security incidents were reported to CERT-In in 2025 (29,44,248), up from 20.4 lakh in 2024.',
        source: 'PIB, 24 Mar 2026',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2244504',
      },
      {
        stat: '₹22,495 crore',
        text: 'was lost to cyber fraud by people in India in 2025, according to Home Ministry data.',
        source: 'ThePrint, 21 Feb 2026',
        url: 'https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930',
      },
      {
        stat: '₹8,690 crore',
        text: 'had been saved by 31 January 2026 through the national system for reporting financial cyber fraud. Speed of response matters.',
        source: 'PIB, 24 Mar 2026',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2244504',
      },
    ],
    opportunities: [
      {
        title: 'Scam protection for families',
        text: 'Simple warnings and help in Indian languages, for people new to digital payments and for older users.',
      },
      {
        title: 'Security for small businesses',
        text: 'Protection a shop, clinic or exporter can afford and run without an expert on staff.',
      },
      {
        title: 'Privacy and trust',
        text: 'Tools that help organisations handle personal data responsibly and show people how it is used.',
      },
      {
        title: 'Skills and careers',
        text: 'Hands-on practice that prepares students from any town for cybersecurity work.',
      },
    ],
    challenges: [
      'What can we design so a first-time internet user can spot a scam before losing money?',
      'What can we build so a small business is as well protected as a large bank?',
      'What can we design so stolen money is stopped before it leaves the victim’s reach?',
      'What can we create so hospitals and colleges keep running even while under attack?',
      'What can we build so people always know who holds their personal data and why?',
      'What can we create so far more young people from small towns build careers in cybersecurity?',
    ],
    incubationExample:
      'A team aiming to halve the number of senior citizens in one city who lose money to phone scams.',
    accelerationExample:
      'A security service already trusted by paying small businesses in one state, ready to serve exporters across India.',
  },
  deeptech: {
    slug: 'deeptech',
    name: 'DeepTech',
    topic: 'deep tech',
    summary: 'Science and engineering taken from the lab into daily life.',
    color: '#9a4a00',
    panelists: [],
    intro:
      'Deep tech turns years of science and engineering into products that are hard to copy. Help us take more of India’s research out of the lab and into people’s lives.',
    why: [
      {
        stat: '₹1 lakh crore',
        text: 'is the size of the Research, Development and Innovation scheme, spread over six years and launched in November 2025.',
        source: 'PIB, 11 Feb 2026',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2226469',
      },
      {
        stat: '20 years',
        text: 'is how long a deep tech venture can now be recognised as a startup, twice the 10 years other startups get.',
        source: 'YourStory, Feb 2026',
        url: 'https://yourstory.com/2026/02/govt-includes-deep-tech-startups-in-startup-definition-with-higher-limit-on-years-and-turnover',
      },
      {
        stat: '₹300 crore',
        text: 'is the turnover limit for deep tech startups, against ₹200 crore for others, so benefits last longer as you grow.',
        source: 'YourStory, Feb 2026',
        url: 'https://yourstory.com/2026/02/govt-includes-deep-tech-startups-in-startup-definition-with-higher-limit-on-years-and-turnover',
      },
    ],
    opportunities: [
      {
        title: 'Clean energy and storage',
        text: 'Better batteries, materials and power systems for homes, farms and factories.',
      },
      {
        title: 'Robotics and smart manufacturing',
        text: 'Machines and sensors that make work safer and quality steadier, at a price small factories can pay.',
      },
      {
        title: 'Space, drones and sensing',
        text: 'Eyes in the sky for farming, disaster response, mapping and infrastructure.',
      },
      {
        title: 'Advanced materials and components',
        text: 'Critical parts and materials designed and made in India.',
      },
    ],
    challenges: [
      'What can we design so far more of the research done in Indian labs reaches the people it could help?',
      'What can we build so India makes critical components it imports today?',
      'What can we create so a scientist can become a founder without giving up science?',
      'What can we design so clean energy is dependable at any hour, in any village?',
      'What can we build so factories of every size produce more with less waste and no injuries?',
      'What can we create so new materials and machines are proven in months, not years?',
    ],
    incubationExample:
      'Two researchers with a working lab prototype, aiming to prove it outside the lab with their first industry user.',
    accelerationExample:
      'A hardware venture with paid pilots at two factories, ready to move to regular production.',
  },
  quantum: {
    slug: 'quantum',
    name: 'Quantum',
    topic: 'quantum technology',
    summary: 'Early science in computing, communication and sensing, put to use.',
    color: '#a21caf',
    panelists: [],
    intro:
      'Quantum computing, communication and sensing are still young, so India can help lead from the start. Help us turn that early science into useful ventures.',
    why: [
      {
        stat: '₹6,003.65 crore',
        text: 'is the outlay of India’s National Quantum Mission, over eight years.',
        source: 'PIB, 20 Aug 2025',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2158388',
      },
      {
        stat: '1,000 km',
        text: 'of quantum communication network is already in place, on the way to a target of 2,000 km.',
        source: 'PIB, 8 Apr 2026',
        url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2250162',
      },
      {
        stat: '17',
        text: 'startups were supported by the mission as of April 2026. The field is wide open for new founders.',
        source: 'PIB, 8 Apr 2026',
        url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2250162',
      },
    ],
    opportunities: [
      {
        title: 'Quantum-safe security',
        text: 'Helping banks, hospitals and public bodies move to encryption that will stand up to quantum computers.',
      },
      {
        title: 'Sensing and measurement',
        text: 'Highly precise instruments for health, mining, water and navigation.',
      },
      {
        title: 'Software and simulation',
        text: 'Algorithms and tools for medicines, materials, finance and logistics.',
      },
      {
        title: 'Components and training',
        text: 'Lab hardware made in India, and hands-on learning for the people who will use it.',
      },
    ],
    challenges: [
      'What can we design so India’s bank, health and defence data stays safe even when quantum computers can break today’s codes?',
      'What can we build so new medicines and materials are found in a fraction of the time?',
      'What can we create so any engineering student in India can get hands-on with quantum technology?',
      'What can we design so illness, minerals or underground water can be detected far earlier and more precisely?',
      'What can we build so Indian labs no longer wait for imported quantum components?',
      'What can we create so an ordinary business can tell where quantum will truly help it?',
    ],
    incubationExample:
      'A physics and software team aiming to show one hospital that its records can stay private for decades.',
    accelerationExample:
      'A venture already selling quantum lab components to a few institutes, ready to supply many more.',
  },
  'higher-education': {
    slug: 'higher-education',
    name: 'Higher Education',
    topic: 'higher education',
    summary: 'Learning that leads to skills, work and confidence.',
    color: '#2f55d4',
    panelists: [
      {
        name: 'Prof. David Wittenberg',
        role: 'Chief Innovation Officer, 10xGrowth',
        photo: '/venture-studio/david-wittenberg.jpg',
        initials: 'DW',
        bio: '50+ years across industry and academia in the US and India; former Professor of Entrepreneurial Innovation in Mumbai; founder of University 4.0 for professors and administrators. Has advised Reliance, Tata Sons, Accenture, Nestlé and SAP on strategy, innovation and Design Thinking.',
      },
      {
        name: 'Prof. Amit Sheth',
        role: 'Professor, Plaksha University',
        photo: '/venture-studio/amit-sheth.jpg',
        initials: 'AS',
        bio: 'Design practitioner and educator for about three decades, with a focus on inclusive design and design thinking. Founder of Mind’s Eye Design. Helped set up the design institute at Nirma University and led it, and was later Dean of Advancement at Anant National University. MPhil from IIT Bombay, postgraduate in product design from the National Institute of Design, and an engineer from BITS Pilani.',
        linkedin: 'https://www.linkedin.com/in/amitsheth13',
      },
    ],
    intro:
      'Millions of young Indians are in college, and many more want to be. Help us make sure learning leads to real skills, real work and real confidence.',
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
    opportunities: [
      {
        title: 'Learning tied to work',
        text: 'Projects, apprenticeships and credentials that employers trust.',
      },
      {
        title: 'Access for first-generation students',
        text: 'Guidance, language support and finance that help more students start college and finish it.',
      },
      {
        title: 'Better tools for teachers',
        text: 'Ways to prepare, assess and keep learning that give professors more time with students.',
      },
      {
        title: 'Campus innovation',
        text: 'Help for colleges to turn student and faculty ideas into ventures.',
      },
    ],
    challenges: [
      'What can we design that will raise India’s higher education participation rate from 28.4 to 50% by 2035?',
      'What can we create so every graduate leaves college ready to work or to start a venture?',
      'What can we design so a student’s language or hometown no longer limits what they can learn?',
      'What can we build so first-generation students finish college as often as anyone else?',
      'What can we design so teachers and professors keep growing as fast as their students need them to?',
      'What can we create so we measure what students can actually do, not only what they can recall?',
    ],
    incubationExample:
      'Students aiming to double how many first-generation students from their district apply to college.',
    accelerationExample:
      'A venture with paying colleges whose students already find work faster, ready to reach colleges in more states.',
  },
  'cancer-care': {
    slug: 'cancer-care',
    name: 'Cancer Care',
    topic: 'cancer care',
    summary: 'Good care for every family, from screening to recovery.',
    color: '#c4344c',
    panelists: [
      {
        name: 'Dr. Shivam Singla',
        role: 'Consultant Medical Oncologist, S.L. Raheja Hospital',
        photo: '/venture-studio/shivam-singla.jpg',
        initials: 'SS',
        bio: 'Consultant in Medical Oncology, Hematology and Transplant at S.L. Raheja Hospital (a Fortis associate), Mumbai. MD, DNB Medical Oncology, MRCP (SCE) UK. Has treated 20,000+ cancer patients.',
      },
      {
        name: 'Sachin Deshmukh',
        role: 'Integrative medicine and wellness',
        photo: '/venture-studio/sachin-deshmukh.jpg',
        initials: 'SD',
        bio: 'Trained as a physician in India, with several degrees and diplomas in holistic medicine, homeopathy, Ayurveda and yoga therapy. His expertise also covers integrative medicine and wellness, and lifestyle, mind-body, culinary and precision medicine. He practised medicine for over a decade in India, where he headed the Department of Natural Therapy and Yogic Sciences at a general and cancer hospital in Pune alongside his private practice. Born into a family of yoga masters, he trained under several monks and has been exposed to diverse Vedic traditions and philosophies. He is affiliated with various community-based and academic organisations, and tailors his approach to the specific needs of his students and clients.',
        note: 'He is not a licensed physician in the USA.',
      },
    ],
    intro:
      'Good cancer care in India still depends on where a family lives and whom they know. Help us bring that care to every family, from first screening to recovery.',
    why: [
      {
        stat: '14.6 lakh',
        text: 'estimated new cancer cases in India in 2022 (14,61,427), according to ICMR’s National Cancer Registry Programme.',
        source: 'PIB, 28 Jul 2023',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1943656',
      },
      {
        stat: '39.4%',
        text: 'of India’s total health spending in 2021-22 was paid by families out of their own pockets, down from 62.6% in 2014-15.',
        source: 'PIB, 25 Sep 2024 (National Health Accounts)',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2058791',
      },
      {
        stat: '297',
        text: 'more district day care cancer centres were approved for 2025-26, bringing chemotherapy closer to home.',
        source: 'PIB, 13 Mar 2026',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2239638',
      },
    ],
    opportunities: [
      {
        title: 'Early detection',
        text: 'Screening that is simple, affordable and close to home.',
      },
      {
        title: 'Guidance through treatment',
        text: 'Help for families with appointments, travel, costs and second opinions.',
      },
      {
        title: 'Care close to home',
        text: 'Support for day care centres, home care, nutrition and pain relief.',
      },
      {
        title: 'Life after treatment',
        text: 'Follow-up, counselling and a way back to work for survivors and caregivers.',
      },
    ],
    challenges: [
      'What can we design so far more of India’s estimated 14.6 lakh new cancer cases a year are found at an early stage?',
      'What can we build so a family in a small town gets the same quality of cancer care as a family in a big city?',
      'What can we design so no family falls into debt because someone in it needs cancer treatment?',
      'What can we create so patients complete the treatment they start?',
      'What can we design so recovery and end-of-life care at home are as good as care in hospital?',
      'What can we build so caregivers can look after a loved one without losing their own health or income?',
    ],
    incubationExample:
      'A team aiming to cut the days a cancer patient’s family spends travelling and waiting between diagnosis and first treatment.',
    accelerationExample:
      'A service with paying customers that already gets biopsy results to families in one district within a day, and wants to reach nearby districts.',
  },
  logistics: {
    slug: 'logistics',
    name: 'Logistics',
    topic: 'logistics',
    summary: 'Goods that reach every town cheaper, faster and cleaner.',
    color: '#0e7c86',
    panelists: [
      {
        name: 'Tamil Rajan',
        role: 'Co-founder, Cloudhandz',
        photo: '/venture-studio/tamil-rajan.jpg',
        initials: 'TR',
        bio: 'Mumbai-based logistics and supply chain veteran with 35+ years in express logistics, e-commerce supply chain and aviation. Co-founder of Cloudhandz, earlier co-founded LexCare Global. ISO-certified auditor, IATA Dangerous Goods practitioner, trained in Six Sigma, Kaizen and 5S. Has mentored 20+ startups, one a unicorn, and advises CEOs and leadership teams.',
      },
    ],
    intro:
      'Goods move from farms, factories and warehouses to every home and shop in India. Help us get them there cheaper, faster and cleaner.',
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
    opportunities: [
      {
        title: 'Small-town delivery',
        text: 'Shared routes and local hubs that make delivery worthwhile outside big cities.',
      },
      {
        title: 'Cold chain',
        text: 'Affordable cooling for food and medicine, from the first kilometre to the last.',
      },
      {
        title: 'Better trips for truckers',
        text: 'Return loads, fair payment, and safer and healthier working lives.',
      },
      {
        title: 'Cleaner movement',
        text: 'Electric fleets, smarter packing and less waste in every shipment.',
      },
    ],
    challenges: [
      'What can we design that brings India’s logistics cost, 7.97% of GDP today, down further?',
      'What can we build so a shop in a small town gets its stock as fast and as cheaply as a big-city store?',
      'What can we design so far less fruit, vegetables, milk and medicine spoils on its way to the buyer?',
      'What can we create so small truck owners drive fewer empty kilometres and earn more from every trip?',
      'What can we design so a small manufacturer or exporter always knows where its goods are and when they will arrive?',
      'What can we build so goods, including dangerous goods, reach people with zero accidents and less pollution?',
    ],
    incubationExample:
      'A student team aiming to halve the fruit and vegetables that vendors in one Mumbai ward throw away each day.',
    accelerationExample:
      'A delivery startup that already restocks neighbourhood stores in one city by the next morning, and wants to do the same in a second city.',
  },
  agriculture: {
    slug: 'agriculture',
    name: 'Agriculture',
    topic: 'agriculture',
    summary: 'Farming that pays, lasts and wastes less.',
    color: '#2e7d32',
    panelists: [],
    intro:
      'Farming feeds the country and employs almost half its workers, yet many farm families earn little from it. Help us make farming pay, and last.',
    why: [
      {
        stat: '46.1%',
        text: 'of India’s workforce depends on agriculture for a living.',
        source: 'PIB factsheet, 12 Aug 2026',
        url: 'https://pib.gov.in/FactsheetDetails.aspx?Id=150917',
      },
      {
        stat: '86.21%',
        text: 'of farm holdings were smaller than two hectares in the 2015-16 agriculture census, so solutions must work on small plots.',
        source: 'Business Standard, 2 Oct 2018',
        url: 'https://business-standard.com/article/economy-policy/indian-farm-size-shrank-further-by-6-in-5-years-to-2015-16-census-shows-118100101057_1.html',
      },
      {
        stat: '11.59%',
        text: 'of guava is lost during farm operations alone, before it reaches a market. For tomato it is 8.37%.',
        source: 'PIB, 1 Aug 2025 (NABCONS study, 2022)',
        url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2151371',
      },
    ],
    opportunities: [
      {
        title: 'Less loss after harvest',
        text: 'Storage, sorting and processing close to the farm.',
      },
      {
        title: 'Water and soil',
        text: 'Affordable ways to measure, save and restore what every crop depends on.',
      },
      {
        title: 'Fair markets and finance',
        text: 'Price information, direct buyers, and credit or insurance that suits small farms.',
      },
      {
        title: 'New income for farm families',
        text: 'Value-added products, farm tourism and allied work such as dairy and fisheries.',
      },
    ],
    challenges: [
      'What can we design so a family farming less than two hectares earns a steady, dignified income?',
      'What can we build so far less of each harvest is lost between the field and the market?',
      'What can we create so farmers grow more with less water and healthier soil?',
      'What can we design so one bad monsoon no longer pushes a farm family into debt?',
      'What can we build so farmers know a fair price before they sell, and get it?',
      'What can we create so young people see farming as a career worth choosing?',
    ],
    incubationExample:
      'A team aiming to cut the tomatoes that growers in one taluka throw away each season by half.',
    accelerationExample:
      'A venture already serving paying farmer groups in one district, ready to work with groups in three more.',
  },
};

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
    'My idea doesn’t fit any of the eight cohorts. Can I still apply?',
    'Yes. Choose “Another technology or sector” in the form and tag the venture type that fits you best. New cohorts open as their panels form, and you can also propose a cohort.',
  ],
  [
    'What is the difference between Horizontal and Vertical?',
    'A Horizontal is a technology that can serve many sectors, such as XR or cybersecurity. A Vertical is one sector, such as agriculture or cancer care. If your venture is both, pick the one where you most need help.',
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
    'Use the “Join as a panelist or CoCreator” form. We welcome experts to every panel, along with funders, partners and mentors.',
  ],
] as const;
