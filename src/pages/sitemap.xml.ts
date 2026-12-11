// Only canonical, indexable pages. No #fragments; the 404 page is excluded.
import type { APIRoute } from 'astro';
import { caseStudies } from '../data/content';
import { blogs } from '../data/blogs';

export const GET: APIRoute = ({ site }) => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const paths = ['/', '/blog/', ...caseStudies.map((c) => `/projects/${c.slug}/`), ...blogs.map((b) => `/blog/${b.slug}/`)];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
