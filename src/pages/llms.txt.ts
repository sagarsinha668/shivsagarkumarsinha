// Plain-text profile for AI assistants and answer engines, generated from the same data as the site.
import type { APIRoute } from 'astro';
import { person, caseStudies, experience, stack, projectGroups } from '../data/content';
import { blogs } from '../data/blogs';

export const GET: APIRoute = ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const body = [
    `# ${person.name}`,
    '',
    `> ${person.tagline}. ${person.summary} Based in ${person.location}. ${person.status}.`,
    '',
    '## Contact',
    `- WhatsApp / phone: ${person.phone}`,
    `- Email: ${person.email}`,
    `- LinkedIn: ${person.linkedin}`,
    `- GitHub: ${person.github}`,
    `- Resume (PDF): ${u(person.resume)}`,
    `- Blog: ${u('/blog/')}`,
    '',
    '## Case studies',
    ...caseStudies.map((c) => `- [${c.title}](${u(`/projects/${c.slug}/`)}): ${c.summary} Stack: ${c.stack.join(', ')}.`),
    '',
    '## Blog',
    ...blogs.map((b) => `- [${b.title}](${u(`/blog/${b.slug}/`)}) (${b.publishedAt}, ${b.category}): ${b.summary}`),
    '',
    '## Experience',
    ...experience.map((e) => `- ${e.role}, ${e.org} (${e.when}). ${e.text}`),
    '',
    '## Skills',
    ...stack.map((g) => `- ${g.key.replace('_', ' / ')}: ${g.items.join(', ')}`),
    '',
    ...projectGroups.flatMap((g) => ['', `## ${g.title}`, ...g.items.map((p) => `- ${p.name} (${p.kind}): ${p.text}${p.url ? ' ' + p.url : ''}${p.repo ? ' Code: ' + p.repo : ''}`)]),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
