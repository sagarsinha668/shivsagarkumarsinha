// All site copy lives here. Components and pages only render it.
// Rule: never invent numbers. Every claim comes from the resume PDF or Readme.md.

import hospital from '../assets/work/hospitalmanagemnetsystem.png';
import laundrify from '../assets/work/Laundrify.png';
import suitup from '../assets/work/suitup.png';
import annanya from '../assets/work/annayayoga.png';
import progressplus from '../assets/work/progressplus.png';
import manufyn from '../assets/work/manufyn.webp';
import ayurvishwa from '../assets/work/ayurvishwa.webp';
import pts from '../assets/work/pts.png';
import whispering from '../assets/work/whispering.png';
import planmyestate from '../assets/work/planmyestate.webp';
import athaayoga from '../assets/work/athaayoga.webp';
import alirastays from '../assets/work/alirastays.webp';
import prasar from '../assets/work/prasar.webp';
import sparclights from '../assets/work/sparclights.webp';
import shotTf from '../assets/showcase/testsandfunnels.webp';
import shotFigured from '../assets/showcase/figured.webp';
import shotAnnanya from '../assets/showcase/annanyayoga.webp';
import shotGrit from '../assets/showcase/gritforce8.webp';
import yab from '../assets/work/yab.png';

export const person = {
  name: 'Shiv Sagar Kumar Sinha',
  short: 'Shiv Sagar',
  role: 'Full-Stack Software Developer',
  location: 'Badarpur, New Delhi, India',
  city: 'New Delhi',
  email: 'sagarsinha668@gmail.com',
  phone: '+91 88005 92035',
  phoneHref: 'tel:+918800592035',
  whatsapp: `https://wa.me/918800592035?text=${encodeURIComponent('Hi Shiv Sagar, I saw your portfolio and would like to talk about a role.')}`,
  resume: '/Shiv-Sagar-Kumar-Sinha-Resume.pdf',
  linkedin: 'https://www.linkedin.com/in/sagarsinha668/',
  github: 'https://github.com/sagarsinha668',
  instagram: 'https://www.instagram.com/sagarsinha668/',
  handle: 'sagarsinha668',
  summary:
    'Full-stack software developer with ~2 years of experience building business applications, ERP/CRM/POS systems, e-commerce platforms and AI-powered tools with React, TypeScript, Node.js, MongoDB and PostgreSQL.',
  status: 'Open to full-time roles · 7-day notice',
};

export const seo = {
  title: 'Shiv Sagar Kumar Sinha | Full-Stack Software Developer',
  description:
    'Shiv Sagar Kumar Sinha is a full-stack software developer in New Delhi building React apps, Node.js backends, ERP/CRM/POS systems, SaaS products and AI-powered software.',
  knowsAbout: [
    'Full-Stack Development', 'React', 'TypeScript', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL',
    'Supabase', 'REST API Development', 'ERP Development', 'CRM Development', 'POS Systems', 'SaaS Development',
    'Database Design', 'Role-Based Access Control', 'AI Application Development', 'Google Gemini API',
    'WordPress Development', 'Shopify Development', 'Astro', 'Technical SEO',
  ],
};

// n matches the [0n] label on each homepage section
export const nav = [
  { n: '01', label: 'About', href: '/#about' },
  { n: '02', label: 'Process', href: '/#process' },
  { n: '03', label: 'Work', href: '/#work' },
  { n: '06', label: 'Experience', href: '/#experience' },
  { n: '07', label: 'Stack', href: '/#stack' },
  { n: '09', label: 'Contact', href: '/#contact' },
];

export const marquee = [
  'React 19', 'TypeScript', 'Node.js', 'Express 5', 'MongoDB', 'PostgreSQL', 'Supabase', 'Gemini Vision',
  'BullMQ', 'Tailwind CSS', 'Shopify Liquid', 'WordPress', 'Astro', 'GSAP', 'Figma', 'Technical SEO',
];

// From Readme.md
export const stats = [
  { n: 10, label: 'WordPress websites' },
  { n: 5, label: 'Shopify stores' },
  { n: 10, label: 'Astro & React websites' },
  { n: 5, label: 'CRM, ERP & POS systems' },
];

export const about = {
  heading: 'Trained as an engineer. I build like one.',
  story: [
    'I started in mechanical engineering, moved to automation and robotics, and ended up writing the software that small businesses run their day on. Clinics, laundries, tailoring workshops, manufacturers.',
    'Most of the time I own the whole thing: the screens in Figma, the React frontend, the Node.js API, the MongoDB or PostgreSQL schema, and the technical SEO that gets it found.',
    'I care about the boring details that keep a business running. Money stored as integers. Invoice numbers with no gaps. Retries that never charge twice. A slot that can never be booked by two people.',
  ],
};

export type Decision = { title: string; challenge: string; decision: string; why: string };
export type CaseStudy = {
  slug: string;
  index: string;
  name: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  kind: string;
  industry: string;
  summary: string;
  problem: string;
  objectives: string[];
  role: string;
  built: string;
  flow?: string[];
  architecture: { layer: string; tech: string; note: string }[];
  decisions: Decision[];
  security: string[];
  outcome: string[];
  stack: string[];
  url?: string;
  image?: ImageMetadata;
  imageAlt?: string;
};

// The four engineering stories. Each gets its own indexable page at /projects/<slug>/
export const caseStudies: CaseStudy[] = [
  {
    slug: 'ayurvishwa-crm',
    index: '01',
    name: 'Ayurvishwa CRM',
    title: 'Ayurvishwa CRM: a clinic management system',
    seoTitle: 'Ayurvishwa CRM Case Study | Clinic Management Software | Shiv Sagar',
    seoDescription:
      'How I built a clinic management system with React 19, TypeScript, Express 5 and MongoDB: double-booking prevention with optimistic locking, five role-based dashboards and live analytics.',
    keywords: ['Clinic management system', 'Healthcare software', 'React', 'Node.js', 'MongoDB', 'Optimistic locking'],
    kind: 'CRM · Clinic management',
    industry: 'Healthcare',
    summary: 'Appointments, staff and patient records for an Ayurvedic clinic group, with a booking engine that cannot double-book.',
    problem:
      'An Ayurvedic clinic group needed appointments, staff and patient records in one place, without two patients ever landing in the same slot.',
    objectives: [
      'One system for appointments, staff and patient records across clinics.',
      'A slot can never be booked twice, even when two requests arrive at the same moment.',
      'Every role sees only its own dashboard and data.',
      'Clinic owners see live operational metrics.',
    ],
    role: 'Software developer at Tests & Funnels. I built the data model, the booking engine, the API and the dashboards.',
    built: 'Booking, patient records and five role-specific dashboards with real-time metrics for clinic owners.',
    architecture: [
      { layer: 'Frontend', tech: 'React 19 + TypeScript', note: 'Role-aware routing with route guards per dashboard.' },
      { layer: 'API', tech: 'Node.js + Express 5', note: 'REST API with JWT authentication and authorisation middleware.' },
      { layer: 'Data', tech: 'MongoDB', note: 'Booking documents with TTL holds; 8+ aggregation pipelines for metrics.' },
    ],
    decisions: [
      {
        title: 'Double-booking engine',
        challenge: 'Two people can ask for the same slot at the same instant. A "check, then save" flow lets both through.',
        decision: 'Booking runs as an atomic three-phase optimistic-locking flow in MongoDB, with TTL holds on slots.',
        why: 'Correct under concurrency without a global lock, and a hold that is abandoned expires on its own.',
      },
      {
        title: 'Five isolated dashboards',
        challenge: 'Different staff roles must never see each other’s data or actions.',
        decision: 'Five role dashboards secured with JWT sessions, server middleware and client route guards.',
        why: 'Access is enforced on the server for every request; hiding a button is never the security.',
      },
      {
        title: 'Metrics in the database',
        challenge: 'Owners need live numbers without exporting spreadsheets.',
        decision: 'Designed 8+ MongoDB aggregation pipelines that compute the metrics where the data lives.',
        why: 'One query per metric instead of shipping raw records to the browser.',
      },
    ],
    security: ['JWT sessions', 'Authorisation middleware on every API route', 'Route guards per role in the UI'],
    outcome: ['Five isolated role dashboards', '8+ aggregation pipelines for real-time metrics', 'Double booking prevented at the database level', 'Live demo on Vercel'],
    stack: ['React 19', 'TypeScript', 'Node.js', 'Express 5', 'MongoDB', 'JWT'],
    url: 'https://hospital-management-system-phi-three.vercel.app',
    image: hospital,
    imageAlt: 'Ayurvishwa CRM admin dashboard listing clinics in Nashik, Pune and Mumbai with booking slots',
  },
  {
    slug: 'namo-laundry',
    index: '02',
    name: 'Namo Laundry',
    title: 'Namo Laundry: a franchise POS and CRM',
    seoTitle: 'Laundry POS & CRM Case Study | Namo Laundry | Shiv Sagar',
    seoDescription:
      'A multi-store laundry POS and CRM in React, TypeScript, Node.js and MongoDB: integer-paise billing, gapless GST invoices, idempotent payments, barcode garment tracking and WhatsApp alerts.',
    keywords: ['Laundry POS software', 'Retail POS', 'CRM', 'Idempotency', 'Node.js', 'MongoDB'],
    kind: 'POS · Franchise CRM',
    industry: 'Retail services',
    summary: 'Billing, garment tracking and customer updates for every store of a laundry franchise.',
    problem:
      'A multi-store laundry franchise needed one system for billing, garment tracking and customer updates across every store.',
    objectives: [
      'Billing totals that never drift by a paisa.',
      'Invoice numbers with no gaps, per store, for GST.',
      'No double charge when the network flickers and a request is retried.',
      'Every garment traceable from drop-off to pickup, and customers told when it is ready.',
    ],
    role: 'Software developer at Tests & Funnels. I built the billing core, the API, the POS screens and the hardware integration.',
    built:
      'Per-garment barcode tagging linked to billing, GST-correct invoices with per-store GSTINs, WhatsApp "order ready" alerts, role-based access and an analytics dashboard.',
    architecture: [
      { layer: 'POS / CRM', tech: 'React + TypeScript', note: 'Counter screens, barcode scanning and Web Audio scan feedback.' },
      { layer: 'API', tech: 'Node.js', note: 'Billing core with idempotency-key middleware and TTL cache.' },
      { layer: 'Data', tech: 'MongoDB', note: 'Integer-paise amounts, price snapshots and atomic invoice counters.' },
      { layer: 'Jobs', tech: 'BullMQ', note: 'WhatsApp notifications sent from a queue, behind a swappable provider.' },
    ],
    decisions: [
      {
        title: 'Integer-paise ledger',
        challenge: 'Floating-point money drifts (0.1 + 0.2 is not 0.3), and price changes must not rewrite old bills.',
        decision: 'All money stored as integer paise with atomic updates; prices snapshotted at order time.',
        why: 'Totals are exact and an invoice from last month still says what the customer paid.',
      },
      {
        title: 'Gapless invoice numbers',
        challenge: 'Counting documents to get the next number breaks when two counters bill at once.',
        decision: 'Atomic counters per store instead of countDocuments.',
        why: 'No duplicates and no gaps, which GST invoices need.',
      },
      {
        title: 'Idempotent payments',
        challenge: 'A flaky network makes the app retry, and a retry must not charge twice.',
        decision: 'Custom idempotency-key middleware with a TTL cache returns the first result for a repeated key.',
        why: 'A double tap or a retry is safe by design.',
      },
      {
        title: 'Queue-based notifications',
        challenge: 'A slow messaging provider should never block the billing counter.',
        decision: 'WhatsApp alerts go through a BullMQ queue behind a NotificationProvider interface.',
        why: 'Checkout stays fast, and the provider can be swapped without touching billing.',
      },
      {
        title: 'Hardware at the counter',
        challenge: 'Staff tag and scan garments all day.',
        decision: 'USB and Bluetooth barcode scanners with thermal tags, plus Web Audio feedback on every scan.',
        why: 'Staff hear a successful scan without looking at the screen.',
      },
    ],
    security: ['Role-based access', 'Per-store data scoping', 'Idempotency keys on payment routes'],
    outcome: ['Exact integer billing with per-store GSTINs', 'Gapless invoice numbering', 'Retry-safe payments', 'Live demo on Render'],
    stack: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'BullMQ', 'Web Audio API'],
    url: 'https://laundrify-igm9.onrender.com/',
    image: laundrify,
    imageAlt: 'Namo Laundry POS dashboard with revenue, outstanding amount, order status and the delivery plan',
  },
  {
    slug: 'suitup-erp',
    index: '03',
    name: 'SuitUP',
    title: 'SuitUP: an ERP for a tailoring workshop',
    seoTitle: 'SuitUP ERP Case Study | Tailoring Workshop ERP | Shiv Sagar',
    seoDescription:
      'A tailoring workshop ERP on React 19, Supabase and PostgreSQL: Row-Level Security across 10+ entities, atomic PL/pgSQL order numbers and Canvas compression that cut fabric photos by about 75%.',
    keywords: ['ERP development', 'Tailoring ERP', 'Supabase', 'PostgreSQL Row-Level Security', 'PL/pgSQL'],
    kind: 'ERP · Tailoring workshop',
    industry: 'Fashion & tailoring',
    summary: 'Orders, customers, measurements and fabric photos for a tailoring workshop, secured inside PostgreSQL.',
    problem:
      'A tailoring workshop tracked orders, measurements and fabric photos on paper and phones. Staff needed shared data without seeing what they should not.',
    objectives: [
      'Orders, customers, measurements and fabric images in one system.',
      'Access rules enforced by the database itself.',
      'Order numbers that never collide.',
      'Fast photo uploads from phones on a workshop network.',
    ],
    role: 'Software developer at Tests & Funnels. I designed the schema, the security policies, the database functions and the React app.',
    built: 'An ERP for orders, customers, measurements and fabric images, on Supabase with PostgreSQL doing the heavy lifting.',
    architecture: [
      { layer: 'Frontend', tech: 'React 19', note: 'Order and customer screens; Canvas compresses photos before upload.' },
      { layer: 'Backend', tech: 'Supabase', note: 'Auth, storage and auto-generated APIs.' },
      { layer: 'Data', tech: 'PostgreSQL + PL/pgSQL', note: 'RLS policies and JSONB triggers on 10+ entities; atomic order-number RPCs.' },
    ],
    decisions: [
      {
        title: 'Row-Level Security',
        challenge: 'Staff share one database but must only see the rows their role allows.',
        decision: 'PostgreSQL Row-Level Security policies and JSONB triggers across 10+ entities.',
        why: 'The rule lives in the database, so no API path or bug in the UI can bypass it.',
      },
      {
        title: 'Atomic order numbers',
        challenge: 'Two orders created together could get the same number.',
        decision: 'Order numbers come from atomic RPC functions written in PL/pgSQL.',
        why: 'Duplicate IDs are impossible, not just unlikely.',
      },
      {
        title: 'Compress before upload',
        challenge: 'Full-size fabric photos from phones are slow to upload and store.',
        decision: 'HTML5 Canvas compresses images in the browser before they are sent.',
        why: 'Fabric images came out about 75% smaller.',
      },
    ],
    security: ['PostgreSQL Row-Level Security', 'JSONB audit triggers', 'Supabase Auth'],
    outcome: ['RLS on 10+ entities', 'Zero duplicate order numbers by design', '~75% smaller fabric images'],
    stack: ['React 19', 'Supabase', 'PostgreSQL', 'PL/pgSQL', 'HTML5 Canvas'],
    url: 'https://orders.suitupbykailashtalreja.com/',
    image: suitup,
    imageAlt: 'SuitUP ERP customer list with order counts and amounts due',
  },
  {
    slug: 'willlikho-ai',
    index: '04',
    name: 'WillLikho AI',
    title: 'WillLikho AI: AI-assisted estate planning for India',
    seoTitle: 'WillLikho AI Case Study | AI Legal Document Generation | Shiv Sagar',
    seoDescription:
      'An AI-assisted Will-writing platform built with React 19, Node.js, MongoDB and Gemini Vision: deterministic legal rules, document data extraction and automated DOCX/PDF generation.',
    keywords: ['AI legal document generation', 'Gemini Vision API', 'Document extraction', 'DOCX generation', 'React'],
    kind: 'AI · Legal tech',
    industry: 'Legal & finance',
    summary: 'A guided flow that turns a family’s documents and answers into a legally structured Will.',
    problem:
      'Writing a legally sound Will in India is confusing and expensive. The rules depend on which succession act applies, and assets are spread across many documents.',
    objectives: [
      'Guide a person from first question to a finished Will.',
      'Read details from their documents instead of making them type everything.',
      'Keep legal logic predictable and reviewable.',
      'Produce a correct DOCX/PDF every time.',
    ],
    role: 'Software developer at Tests & Funnels. I built the AI extraction pipeline, the rules engine integration, the form state and the document generator.',
    built: 'A guided flow from screener to a finished Will, with AI reading documents and a human expert reviewing the result.',
    flow: ['Screener', 'Payment', '65–80 question form', 'AI clarification', 'Expert review', 'Will as DOCX/PDF'],
    architecture: [
      { layer: 'Frontend', tech: 'React 19 + Zustand + Immer', note: 'A dependency graph decides which form sections appear.' },
      { layer: 'API', tech: 'Node.js + Passport.js', note: 'OAuth 2.0 sessions and strict tenant isolation.' },
      { layer: 'AI', tech: 'Google Gemini Vision', note: 'Reads Aadhaar, passbooks and deeds; fault-tolerant JSON parsing.' },
      { layer: 'Documents', tech: 'docxtemplater', note: 'AST-based DOCX/PDF generation with dynamic clauses and asset tables.' },
      { layer: 'Data', tech: 'MongoDB', note: 'Answers, documents and review state.' },
    ],
    decisions: [
      {
        title: 'AI reads, rules decide',
        challenge: 'A language model can sound right and still be legally wrong.',
        decision: 'Legal rules run in a deterministic engine. AI only extracts and clarifies; it never decides legal logic.',
        why: 'The same answers always produce the same Will, and an expert can review why.',
      },
      {
        title: 'Fault-tolerant extraction',
        challenge: 'Model output is not always valid JSON.',
        decision: 'A multimodal Gemini Vision pipeline with fault-tolerant JSON parsing.',
        why: 'One malformed response doesn’t break a user’s session.',
      },
      {
        title: 'Validated identifiers',
        challenge: 'A wrong Aadhaar or IFSC in a Will is expensive to fix later.',
        decision: 'Aadhaar checked with the Verhoeff checksum; IFSC, PRAN, UAN and demat formats validated too.',
        why: 'Typos are caught while the person is still filling in the form.',
      },
      {
        title: 'Document generation',
        challenge: 'Every Will has different clauses and a different list of assets.',
        decision: 'An AST-based docxtemplater pipeline fills one of three Will templates, inserting clauses and asset tables.',
        why: 'Output is structured and repeatable, not string-concatenated.',
      },
    ],
    security: ['OAuth 2.0 with Passport.js', 'Strict tenant isolation', 'Deterministic state tracking'],
    outcome: ['End-to-end flow from screener to a generated Will', 'Three Will templates with dynamic asset tables', 'AI limited to extraction and clarification'],
    stack: ['React 19', 'Node.js', 'MongoDB', 'Gemini Vision', 'docxtemplater', 'Passport.js'],
  },
];

// Pinned diagonal cascade 01-06: the four case studies plus one WordPress and one Shopify build
export const featured = [
  ...caseStudies.map((c) => ({ index: c.index, name: c.name, kind: c.kind, text: c.summary, stack: c.stack.slice(0, 3), href: `/projects/${c.slug}/`, live: c.url, image: c.image, alt: c.imageAlt })),
  { index: '05', name: 'Manufyn', kind: 'WordPress · B2B manufacturing', text: 'A B2B manufacturing site with a materials library, TechArticle and FAQ schema, built to be found.', stack: ['WordPress', 'JSON-LD', 'Technical SEO'], href: undefined, live: 'https://manufyn.com/', image: manufyn, alt: 'Manufyn manufacturing website homepage' },
  { index: '06', name: 'Sparclights', kind: 'Shopify · Lighting store', text: 'A lighting brand’s Shopify store: theme work and product-level SEO.', stack: ['Shopify Liquid', 'OS 2.0', 'Product SEO'], href: undefined, live: 'https://sparclights.in/', image: sparclights, alt: 'Sparclights Shopify store homepage' },
];

// Astro and React websites from Readme.md, shown under the six cards. Screenshots: full-page captures.
export const showcase = [
  { name: 'Tests & Funnels', tech: 'Astro', url: 'https://testsandfunnels.com/', image: shotTf },
  { name: 'Figured', tech: 'Astro', url: 'https://figured.sbs/', image: shotFigured },
  { name: 'Annanya Yoga', tech: 'Astro', url: 'https://www.annanyayoga.in/', image: shotAnnanya },
  { name: 'GritForce8', tech: 'React', url: 'https://gritforce8.com/', image: shotGrit },
  { name: 'Progressive Tooling Systems', tech: 'React', url: 'https://progressivetoolingsystems.com/', image: pts },
  { name: 'Whispering Chevrons', tech: 'React', url: 'https://whisperingchevrons.in/', image: whispering },
];

export type LiveSite = { name: string; type: string; note: string; url?: string; image?: ImageMetadata };
export const liveSites: LiveSite[] = [
  { name: 'Annanya Yoga CRM', type: 'CRM', note: 'Studio CRM for leads, consults, trials and sessions. Private.', image: annanya },
  { name: 'ProgressPlus', type: 'CRM', note: 'Client admin for programmes, sessions and assessments. Private.', image: progressplus },
  { name: 'Ayurvishwa Healthcare', type: 'WordPress', note: 'EEAT location pages, claims rewritten for YMYL rules.', url: 'https://ayurvishwahealthcare.com/', image: ayurvishwa },
  { name: 'Javitri Hospital', type: 'WordPress', note: 'Three IVF clinics in local search with one JSON-LD graph.', url: 'https://javitrihospital.co.in/' },
  { name: 'Stickler', type: 'Shopify', note: 'Storefront customisation.', url: 'https://stickler.shop/' },
  { name: 'Ayurvishwa Shop', type: 'Shopify', note: 'Storefront customisation.', url: 'https://shop.ayurvishwahealthcare.com/' },
  { name: 'Young & Billionaire', type: 'Shopify', note: 'Fashion store with custom theme styling.', url: 'https://youngandbillionaire.co.in/', image: yab },
  { name: 'PlanMyEstate', type: 'WordPress', note: 'Financial services site built around trust and leads.', url: 'https://planmyestate.in/', image: planmyestate },
  { name: 'AthaYoga', type: 'WordPress', note: 'Yoga studio with class schedules.', url: 'https://athaayoga.com/', image: athaayoga },
  { name: 'AliraStays', type: 'WordPress', note: 'Hospitality site with an easy inquiry flow.', url: 'https://alirastays.com/', image: alirastays },
  { name: 'Prasar', type: 'WordPress', note: 'Corporate communications site.', url: 'https://prasar.net/', image: prasar },
];

export const principles = [
  { icon: 'Coins', title: 'Money is an integer', text: 'Paise, not floats. Prices snapshotted at order time.' },
  { icon: 'Hash', title: 'IDs never collide', text: 'Atomic counters and RPCs, safe under concurrency.' },
  { icon: 'RefreshCw', title: 'Retries are safe', text: 'Idempotency keys, so a double tap is not a double charge.' },
  { icon: 'Lock', title: 'Tenants never leak', text: 'Row-Level Security and store scoping on every query.' },
];

// How a project moves: six steps, shown as the pinned 01-06 cascade (section 02). Copy from the owner.
export const process = [
  { icon: 'Telescope', title: 'Discovery', text: 'Understanding your business, target audience, and project goals to ensure a solid foundation.' },
  { icon: 'Workflow', title: 'Planning', text: 'Creating comprehensive sitemaps, wireframes, and defining the technical architecture.' },
  { icon: 'PenTool', title: 'Design', text: 'We create visually appealing and user-focused designs that enhance the user experience.' },
  { icon: 'CodeXml', title: 'Development', text: 'Translating designs into responsive, functional, and technically optimized code.' },
  { icon: 'BugOff', title: 'Testing', text: 'Ensuring cross-browser compatibility, fast load times, and completely bug-free performance.' },
  { icon: 'Rocket', title: 'Deployment', text: 'Launching your high-performing website on live servers with final SEO optimizations.' },
];

export const experience = [
  {
    when: 'Nov 2024 — Present',
    role: 'Software Developer',
    org: 'Tests & Funnels',
    text: 'Full-stack business systems, client websites and e-commerce storefronts, from data modelling to deployment.',
    points: [
      'Built Ayurvishwa CRM, SuitUP ERP, Namo Laundry POS and WillLikho AI.',
      'WordPress sites for Manufyn, Ayurvishwa and Javitri Hospital.',
      'Shopify storefronts for Stickler, Sparclights and Ayurvishwa Shop.',
    ],
  },
  {
    when: 'Freelance',
    role: 'Full-stack developer',
    org: 'Independent',
    text: 'React and MERN platforms for GritForce8, Whispering Chevrons and Progressive Tooling Systems.',
    points: [],
  },
  { when: '2022 — 2025', role: 'B.Tech, Automation & Robotics', org: 'USAR, GGSIPU, New Delhi', text: 'CGPA 7.9.', points: [] },
  { when: '2019 — 2022', role: 'Diploma, Mechanical Engineering', org: 'G.B. Pant Institute of Technology, New Delhi', text: 'Scored 80%.', points: [] },
];

export const stack = [
  { key: 'frontend', items: ['React 19', 'TypeScript', 'Redux', 'Zustand + Immer', 'Tailwind CSS', 'Astro', 'Canvas', 'GSAP'] },
  { key: 'backend', items: ['Node.js', 'Express 5', 'REST APIs', 'JWT + RBAC', 'Passport.js', 'BullMQ', 'Redis'] },
  { key: 'data', items: ['MongoDB', 'Mongoose', 'PostgreSQL', 'PL/pgSQL', 'Supabase + RLS', 'SQL'] },
  { key: 'ai', items: ['Gemini API + Vision', 'Anthropic API', 'LangChain', 'docxtemplater', 'Claude Code', 'Cursor'] },
  { key: 'commerce_cms', items: ['Shopify Liquid', 'OS 2.0 themes', 'Admin GraphQL', 'WordPress', 'WP REST API'] },
  { key: 'seo', items: ['Technical SEO', 'JSON-LD', 'Search Console', 'GA4', 'Semrush'] },
  { key: 'tools', items: ['Git', 'GitHub', 'VS Code', 'Figma', 'Vercel', 'Netlify'] },
];

export const faq = [
  { q: 'What roles are you looking for?', a: 'Full-stack developer roles first, and frontend roles with real UI work. Remote-first, or onsite in Delhi NCR.' },
  { q: 'What is your notice period?', a: 'Seven days.' },
  { q: 'Where are you based?', a: 'Badarpur, New Delhi.' },
  { q: 'Have you worked in a team, or only solo?', a: 'Both. I work with a team at Tests & Funnels and own projects end to end as a freelancer. I write specs and document decisions so others can pick the work up.' },
  { q: 'How do you use AI coding tools?', a: 'As fast pair programmers with strict specs. AI drafts and extracts; I review every line, and business rules like money, legal logic and access control stay deterministic.' },
  { q: 'Can I see your code?', a: 'Public projects are on GitHub. Most client systems are private, so I am happy to walk through the architecture, data model and trade-offs in an interview.' },
];
