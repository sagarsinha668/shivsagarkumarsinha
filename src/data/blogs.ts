// Blog data and static asset imports. New daily posts are prepended to the top of `blogs`.
// Rule: 200-400 words per post, brand.md voice, 2-3 images per post, every alt contains person.brand.
import type { ImageMetadata } from 'astro';
import { person } from './content';

import gscDashboard from '../assets/blog/search-console-api-generative-ai-metrics/gsc-ai-dashboard.png';
import apiPipeline from '../assets/blog/search-console-api-generative-ai-metrics/api-query-pipeline.jpg';
import dimensionsComparison from '../assets/blog/search-console-api-generative-ai-metrics/dimensions-comparison.jpg';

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
