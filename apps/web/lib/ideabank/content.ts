/**
 * Public content for /ideabank. This repository is public, so only the ten free ideas belong
 * here. The other 190 are in the two paid PDFs, which are never committed (see docs/ideabank.md).
 */

export const IDEA_BANK_PATH = '/ideabank';
export const FREE_PDF = '/idea-bank-free-10-ideas.pdf';

export const SEO = {
  title: 'Idea Bank: 200 startup problems and opportunities for India | Incubator.in',
  description:
    'Ten free startup ideas for India, from a neighbourhood service to a moonshot, and two series of 100 more across ten verticals. Each names the problem, who pays and a first test.',
};

/** In the same order as every chapter of the paid PDFs, and as the rows of the idea grid. */
export const VERTICALS = [
  ['Education & Livelihoods', 'Schools, skills, jobs and careers'],
  [
    'Family, Childhood & Inner Development',
    'Parenting, child safety, relationships and self-knowledge',
  ],
  ['Health & Wellness', 'Care, diagnostics, fitness and elder care'],
  ['Clothing, Jewellery & Personal Care', 'Textiles, handloom, beauty and accessories'],
  ['Food & Agriculture', 'Farms, dairy, processing and restaurants'],
  ['Environment & Energy', 'Water, waste, climate and solar'],
  ['Housing, Infrastructure & Industry', 'Homes, materials, machines and electronics'],
  ['Travel, Mobility & Logistics', 'Tourism, hotels, transport and delivery'],
  ['Finance, Governance, Safety & Community', 'Money, legal, civic, security and local services'],
  ['Media, Entertainment & Culture', 'Content, gaming, sports, arts and events'],
] as const;

/** The twenty venture types, easiest first. 1 to 10 are Series A, 11 to 20 are Series B. */
export const LEVELS = [
  ['Everyday Neighbourhood Business', 'Serve a few streets. Low capital, cash from day one.'],
  ['Home & Micro Business', 'Start from home, often under ₹1 lakh.'],
  ['Franchise & Dealership', 'Run a proven brand’s playbook in your town.'],
  ['Modern Traditional Business', 'An old Indian trade with modern quality, brand and channels.'],
  ['Rural & Cooperative Enterprise', 'Village-scale ventures owned by the producers.'],
  ['Productised Service', 'A fixed-scope service sold at a fixed price.'],
  ['Skilling & Training Business', 'Teach a skill that pays.'],
  ['D2C Consumer Brand', 'Make a product, sell straight to buyers online.'],
  ['Creator & Community Business', 'Build an audience first, then sell to it.'],
  ['Social Enterprise', 'Solve a public problem with a business that pays for itself.'],
  ['Tech-enabled Service', 'An offline service run better with an app and data.'],
  ['Marketplace', 'Match buyers and sellers, earn on each match.'],
  ['SaaS for Bharat', 'Software small Indian businesses pay for monthly.'],
  ['Fintech & Embedded Finance', 'Credit, savings, insurance or payments for the underserved.'],
  ['Make in India Manufacturing', 'Design and make physical products here.'],
  ['Infrastructure Business', 'Build assets others rent: cold rooms, chargers, studios.'],
  ['Category-creating Venture', 'Create a market that doesn’t exist yet.'],
  ['Disruptive Model', 'The same outcome at a fraction of today’s price.'],
  ['Deep-tech Venture', 'New science or engineering at the core.'],
  ['Moonshot', 'Change a whole system for a billion people.'],
] as const;

export interface Idea {
  /** Place in the full bank of 200: ten per level, one for each vertical. */
  number: number;
  title: string;
  what: string;
  problem: string;
  payer: string;
  test: string;
  /** An existing organisation or model to learn from. */
  example?: string;
  reach: string;
}

export const levelOf = (idea: Idea) => Math.ceil(idea.number / 10);
export const verticalOf = (idea: Idea) => VERTICALS[(idea.number - 1) % 10]![0];

/** One from each vertical: five from Series A, five from Series B. */
export const FREE_IDEAS: readonly Idea[] = [
  {
    number: 6,
    title: 'Society Composting Service',
    what: 'Run composters in housing societies, sell compost back.',
    problem:
      'Housing societies must segregate wet waste, but their composters sit unused and smell.',
    payer: 'Housing societies, a monthly fee, plus compost sales.',
    test: 'Run one society’s composter for 30 days on a paid trial and weigh what you divert.',
    example: 'Daily Dump',
    reach: 'Local, India',
  },
  {
    number: 20,
    title: 'Mother-tongue Story Podcasts',
    what: 'Bedtime stories in Marathi, Tamil, Bhojpuri and more.',
    problem:
      'Children growing up in cities and abroad hear less and less of their mother tongue at bedtime.',
    payer: 'Parents by subscription, and sponsors.',
    test: 'Record 10 stories in one language, share them in family groups and count who finishes the third.',
    example: 'Pocket FM',
    reach: 'Global, India and overseas',
  },
  {
    number: 38,
    title: 'Heritage Walks & Food Trails',
    what: 'Storyteller-led walks through old city lanes.',
    problem: 'Visitors see monuments but miss the lanes, food and people that make a city.',
    payer: 'Tourists, schools and companies, per person.',
    test: 'Lead five walks on one route and charge from the first one. Change the script each time.',
    example: 'Delhi Food Walks',
    reach: 'City, India and overseas',
  },
  {
    number: 57,
    title: 'ERP in 7 Days',
    what: 'Fixed-scope ERP set-up for small factories.',
    problem: 'Small factories fear ERP because projects run late and cost more than promised.',
    payer: 'Factory owners, fixed set-up fee and yearly support.',
    test: 'Set up stock and billing only, for one factory, in seven working days.',
    reach: 'Nationwide, India and overseas',
  },
  {
    number: 74,
    title: 'Modern Kolhapuri Footwear',
    what: 'Heritage chappals with comfort soles.',
    problem: 'People love Kolhapuris but find them hard on the feet for a full day.',
    payer: 'Online buyers in India and abroad.',
    test: 'Make 50 pairs with one artisan, get 20 people to walk in them for two weeks, and fix what hurts.',
    reach: 'Global, India and overseas',
  },
  {
    number: 103,
    title: 'Camera Physio',
    what: 'Phone camera tracks exercises and corrects posture.',
    problem:
      'Patients stop physiotherapy because visits are tiring and home exercises go unchecked.',
    payer: 'Clinics and patients, per programme.',
    test: 'Support 15 patients of one clinic over video first. Record which exercises a camera could check reliably.',
    reach: 'Nationwide, India and overseas',
  },
  {
    number: 119,
    title: 'Volunteer & CSR Exchange',
    what: 'Match CSR budgets with verified civic projects.',
    problem:
      'Companies struggle to find credible local projects, and good small NGOs go unnoticed.',
    payer: 'Companies, a yearly fee.',
    test: 'Verify 10 NGOs in one district and place two company projects. Follow the CSR rules closely.',
    reach: 'Nationwide, India',
  },
  {
    number: 155,
    title: 'Farm-gate Solar Cold Rooms',
    what: 'Cold rooms at farms, rented by the crate.',
    problem:
      'Farmers sell perishable crops cheaply because there is no cold storage near the field.',
    payer: 'Farmers and traders, per crate per day.',
    test: 'Place one rented cold room at a village collection point for a season. Record price gained per crate.',
    example: 'Ecozen',
    reach: 'Nationwide, India and overseas',
  },
  {
    number: 182,
    title: 'Early Development Screening AI',
    what: 'Phone videos help flag child development delays early.',
    problem: 'Delays in development are often noticed late, when support is harder.',
    payer: 'Hospitals, preschools and health programmes.',
    test: 'Partner with a child development clinic and compare your flags with specialists on consented videos.',
    reach: 'Global, India and overseas',
  },
  {
    number: 191,
    title: 'Bhasha Guru AI',
    what: 'Voice tutor in all 22 scheduled languages, offline-first.',
    problem:
      'Millions of children learn in a language they do not speak at home, often without internet.',
    payer: 'Governments, foundations and low-cost devices.',
    test: 'Begin with one language, one grade and 100 children. Prove learning gains without internet.',
    example: 'Bhashini',
    reach: 'Global, India and overseas',
  },
];

export const FAQS = [
  {
    q: 'What does each idea include?',
    a: 'The problem, what the venture does, who pays for it, a small first test, and how far it could reach. Where a good model already exists, we name it so you can study it. The ten free ideas are written in exactly the same way, so you can judge before you buy.',
  },
  {
    q: 'How are Series A and Series B different?',
    a: 'Series A covers levels 1 to 10: neighbourhood, home, franchise, craft, rural, service, training, consumer brand, creator and social ventures. Series B covers levels 11 to 20: technology, marketplaces, software, finance, manufacturing, infrastructure, deep-tech and moonshots. No idea appears in both. The names have nothing to do with funding rounds.',
  },
  {
    q: 'Are the free ideas also in the paid series?',
    a: 'Yes. Five of the ten come from Series A and five from Series B, so each paid series gives you 95 ideas you have not seen on this page.',
  },
  {
    q: 'Can I build a venture from one of these ideas?',
    a: 'Yes, any of them, and you owe us nothing. Other readers have the same list, so your advantage comes from how well you know your customers and carry it out. Please do not resell or share the PDF itself.',
  },
  {
    q: 'Will these ideas make money?',
    a: 'We cannot promise that. They are starting points, not tested business plans. Run the first test, speak to real customers, and check any licence you need before you invest.',
  },
  {
    q: 'How do I receive it after paying?',
    a: 'A download button appears as soon as the payment is confirmed, and we email you the link too. It is a PDF, paid for once, with no subscription.',
  },
] as const;
