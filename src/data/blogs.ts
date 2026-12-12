// Blog data and static asset imports. New daily posts are prepended to the top of `blogs`.
// Rule: 200-400 words per post, brand.md voice, 2-3 images per post, every alt contains person.brand.
import type { ImageMetadata } from 'astro';
import { person } from './content';

import gscDashboard from '../assets/blog/search-console-api-generative-ai-metrics/gsc-ai-dashboard.png';
import apiPipeline from '../assets/blog/search-console-api-generative-ai-metrics/api-query-pipeline.jpg';
import dimensionsComparison from '../assets/blog/search-console-api-generative-ai-metrics/dimensions-comparison.jpg';
import pgDeltaInspector from '../assets/blog/supabase-cli-v3-pg-delta-schema-diffs/pg-delta-inspector.png';
import pgDeltaCatalogDiff from '../assets/blog/supabase-cli-v3-pg-delta-schema-diffs/pg-delta-catalog-diff.jpg';
import cliV3Guardrails from '../assets/blog/supabase-cli-v3-pg-delta-schema-diffs/cli-v3-local-first-guardrails.jpg';
import claudeDuetWorkspace from '../assets/blog/claude-duet-proactive-ai-coworker-workflow/claude-duet-workspace.png';
import reactiveVsProactive from '../assets/blog/claude-duet-proactive-ai-coworker-workflow/reactive-vs-proactive.jpg';
import humanInLoopBoundary from '../assets/blog/claude-duet-proactive-ai-coworker-workflow/human-in-the-loop-boundary.jpg';

export type BlogImage = {
  src: ImageMetadata;
  alt: string;
  caption: string;
};

export type BlogSection = {
  heading: string;
  paragraphs: string[];
  code?: { lang: string; snippet: string };
  bullets?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string;
  category: string;
  readingTime: string;
  keywords: string[];
  summary: string;
  cover: BlogImage;
  gallery: BlogImage[];
  sections: BlogSection[];
};

export const blogs: BlogPost[] = [
  {
    slug: 'claude-duet-proactive-ai-coworker-workflow',
    title: 'Claude Duet: From Reactive AI Chat to Proactive Workflows',
    seoTitle: 'Claude Duet Proactive AI Agent Guide | Shiv Sagar',
    seoDescription:
      'Anthropic rolled out Claude Duet across 150+ countries with a Morning Brief, cloud browser, Make tab, and approval gates. Here is what changes for builders.',
    publishedAt: '2026-12-12',
    category: 'AI Engineering',
    readingTime: '2 min read',
    keywords: [
      'Claude Duet',
      'Anthropic Claude Duet',
      'Proactive AI agent',
      'claude.ai/duet',
      'Make tab',
      'Human-in-the-loop AI',
    ],
    summary:
      'Anthropic rolled out Claude Duet out of preview across 150+ countries, shifting AI from waiting for prompts to working in the cloud.',
    cover: {
      src: claudeDuetWorkspace,
      alt: `Illustrative Claude Duet proactive workspace UI showing Morning Brief, Make tab, and an email approval gate, designed by ${person.brand}`,
      caption: 'Illustrative Stitch mockup: Morning Brief cards paired with a gated external action.',
    },
    gallery: [
      {
        src: reactiveVsProactive,
        alt: `Comparison diagram contrasting traditional reactive chat with the Claude Duet proactive cloud agent model, illustrated by ${person.brand}`,
        caption: 'Workflow shift: cloud browser execution continues even after your laptop closes.',
      },
      {
        src: humanInLoopBoundary,
        alt: `Three-stage architecture diagram showing autonomous background tasks separated from gated actions by an approval boundary, illustrated by ${person.brand}`,
        caption: 'Safety boundary: reading and drafting run autonomously; sensitive actions pause for sign-off.',
      },
    ],
    sections: [
      {
        heading: 'Why reactive chat stalls on real tasks',
        paragraphs: [
          'Most AI coding and research sessions still stop the second you close a browser tab or put your laptop to sleep. When I use AI tools alongside MERN and client delivery work, multi-step jobs like inbox triage, competitor checks, or drafting specs break across scattered chats.',
          'You end up copy-pasting the same context again every morning instead of picking up finished drafts.',
        ],
      },
      {
        heading: 'How Claude Duet changes the loop',
        paragraphs: [
          'Claude Duet, available at claude.ai/duet plus Mac, iOS, and Android under Pro, Max, Ultra, and Team plans, reverses that loop. It inherits your existing Claude memory, skills, and connected apps like email, calendar, and Slack, then runs on its own cloud computer and browser even while your device is offline.',
          'Every cycle starts with a Morning Brief, tracks progress in Tasks, and builds recurring deliverables like decks, spreadsheets, or prototypes inside the Make tab.',
        ],
      },
      {
        heading: 'Why approval gates still decide trust',
        paragraphs: [
          'Running autonomously in the cloud only works if critical actions stay gated. Powered primarily by Claude Opus 5.5, Duet reads, researches, and prepares drafts on its own, then pauses to request explicit confirmation before sending sensitive emails, signing documents, or making payments.',
          'That matches how I build production software: keep exploration fast, and lock irreversible actions behind deterministic checks.',
        ],
        bullets: [
          'Use Morning Brief and Make tabs for recurring research and overnight draft prep.',
          'Keep background cloud browser runs isolated from production credentials.',
          'Require explicit human sign-off before sending external messages or approving payments.',
        ],
      },
    ],
  },
  {
    slug: 'supabase-cli-v3-pg-delta-schema-diffs',
    title: 'Safer Postgres Migrations with Supabase CLI v3 and pg-delta',
    seoTitle: 'Supabase CLI v3 and pg-delta Guide | Shiv Sagar',
    seoDescription:
      'Supabase Launch Week 16 shipped CLI v3, config.jsonc, and pg-delta as the default Postgres schema diff engine. Here is how they prevent migration drift.',
    publishedAt: '2026-12-12',
    category: 'PostgreSQL & Supabase',
    readingTime: '2 min read',
    keywords: [
      'Supabase CLI v3',
      'pg-delta',
      'PostgreSQL migrations',
      'Declarative Schemas',
      'Supabase Launch Week 16',
      'Row-Level Security',
    ],
    summary:
      'Supabase Launch Week 16 shipped CLI v3, config.jsonc, and pg-delta as the default Postgres diff engine. Here is how they prevent migration drift and risky remote pushes.',
    cover: {
      src: pgDeltaInspector,
      alt: `Illustrative pg-delta schema diff inspector dashboard tracking RLS policies, auth.users triggers, and config.jsonc status, designed by ${person.brand}`,
      caption: 'Illustrative Stitch mockup: reviewing pg-delta catalog diffs before writing a migration.',
    },
    gallery: [
      {
        src: pgDeltaCatalogDiff,
        alt: `Architecture comparison between legacy migra SQL text diffing and pg-delta live Postgres catalog diffing, illustrated by ${person.brand}`,
        caption: 'Diff engine shift: pg-delta reads live Postgres system catalogs per object instead of parsing raw SQL.',
      },
      {
        src: cliV3Guardrails,
        alt: `Supabase CLI v3 local-first workflow with config.jsonc and explicit --remote guardrails for AI coding agents, illustrated by ${person.brand}`,
        caption: 'CLI v3 safety model: local 127.0.0.1:54322 by default, with --remote confirmation for production.',
      },
    ],
    sections: [
      {
        heading: 'Where old SQL diffs broke',
        paragraphs: [
          'In Postgres apps with Row-Level Security, like my tailoring ERP on Supabase, tables are only half the schema. Real rules live in RLS policies, custom domains, view security settings, and triggers on auth.users.',
          'The older CLI relied on migra, a Python tool that parsed SQL with coarse schema filters. It missed domains, publication memberships, and custom triggers inside managed schemas, forcing me to patch migrations by hand.',
        ],
      },
      {
        heading: 'Switching to pg-delta and CLI v3',
        paragraphs: [
          'Shipped during Launch Week 16, pg-delta is now the default schema diff engine across Postgres 14 through 18. Instead of reading raw text, it loads state into a real Postgres instance and inspects system catalogs per object.',
          'Supabase CLI v3 also pairs config.jsonc schema validation with local-first defaults. Commands target 127.0.0.1:54322 unless you pass --remote, and destructive remote changes require confirmation or --yes in CI.',
        ],
        code: {
          lang: 'bash',
          snippet: `# New projects initialize with config.jsonc
supabase init

# Diffs run against local 127.0.0.1:54322 with pg-delta by default
supabase db diff

# Fallback to legacy migra only when needed
supabase db diff --use-migra

# Production changes require explicit --remote and confirmation
supabase db push --remote --yes`,
        },
      },
      {
        heading: 'Why this fits agentic coding',
        paragraphs: [
          'I use AI coding tools as fast pair programmers under strict specs. CLI v3 lets an agent inspect logs and query local Postgres in read-only mode without ever touching a hosted database by accident.',
          'Tracking RLS policies and auth triggers straight from the catalog keeps every security rule versioned in Git alongside the React and TypeScript code.',
        ],
        bullets: [
          'Keep RLS policies, grants, and auth triggers in declarative SQL files.',
          'Validate local changes with pg-delta before reviewing any migration SQL.',
          'Require explicit --remote confirmation whenever deploying schema changes.',
        ],
      },
    ],
  },
  {
    slug: 'search-console-api-generative-ai-metrics',
    title: 'Tracking AI Search Clicks After the December 2026 Spam Update',
    seoTitle: 'Search Console API generativeAi Tracking | Shiv Sagar',
    seoDescription:
      'Use scope: generativeAi in the Google Search Console API to track AI Overviews and webMultimodal clicks per URL after the December 2026 spam update.',
    publishedAt: '2026-12-11',
    category: 'Technical SEO',
    readingTime: '2 min read',
    keywords: [
      'Search Console API generativeAi',
      'December 2026 spam update',
      'AI Overviews SEO',
      'webMultimodal',
      'Technical SEO',
      'GA4 Search Console',
    ],
    summary:
      'Google finished its December 2026 spam update in just over 28 hours, right as the Search Console API opened programmatic generative AI click tracking.',
    cover: {
      src: gscDashboard,
      alt: `Illustrative Search Console generativeAi monitoring dashboard showing page-level AI click share, designed by ${person.brand}`,
      caption: 'Illustrative Stitch mockup: comparing overall vs. scope: generativeAi clicks per URL.',
    },
    gallery: [
      {
        src: apiPipeline,
        alt: `Node.js cron pipeline querying Search Console API generativeAi metrics into GA4 and BigQuery, illustrated by ${person.brand}`,
        caption: 'Reporting flow: querying overall and generativeAi scopes across web, webMultimodal, and discover.',
      },
      {
        src: dimensionsComparison,
        alt: `Comparison of available dimensions and omitted privacy fields in Search Console generativeAi API scope, illustrated by ${person.brand}`,
        caption: 'API schema trade-off: query strings and position stay omitted, so reporting pivots to URLs.',
      },
    ],
    sections: [
      {
        heading: 'The reporting blind spot',
        paragraphs: [
          'After the December 2026 spam rollout and November core update, traffic shifts often start inside AI Overviews and AI Mode before classic blue links move. Until recently, automated Search Console API jobs could only fetch overall totals.',
          'Sitewide swings showed up in Node.js reports and GA4 without telling you whether a drop hit traditional organic results or AI citations. Google also warns against chunking thin pages just for generative engines, so solid structure matters more than hacks.',
        ],
      },
      {
        heading: 'Querying scope: generativeAi',
        paragraphs: [
          'With the updated Search Analytics API, I pass "scope": "generativeAi" alongside "overall" in reporting scripts. The endpoint exposes clicks, impressions, and CTR back to May 18, 2026 across web, webMultimodal, and discover types, plus verified platform properties.',
          'There is one constraint: Google omits query strings and average position in generativeAi responses for privacy. Instead of chasing missing keywords, I group by page and device dimensions to measure AI traffic share per landing page.',
        ],
        code: {
          lang: 'json',
          snippet: `{
  "startDate": "2026-11-11",
  "endDate": "2026-12-11",
  "type": "web",
  "scope": "generativeAi",
  "dimensions": ["page", "device"],
  "rowLimit": 50
}`,
        },
      },
      {
        heading: 'Why page-level tracking wins',
        paragraphs: [
          'Storing both overall and generativeAi series per URL gives a clean diagnostic signal after algorithm updates. If classic clicks hold steady while AI clicks fall on a technical guide, you know where to inspect.',
          'Pairing fast Astro pages, valid JSON-LD, and linked GA4 Search Console metrics turns AI search reporting into concrete engineering telemetry.',
        ],
        bullets: [
          'Compare scope: "overall" against scope: "generativeAi" per URL each week.',
          'Split web, webMultimodal, and discover before diagnosing traffic changes.',
          'Keep semantic headings and JSON-LD accurate instead of fragmenting thin pages.',
        ],
      },
    ],
  },
];
