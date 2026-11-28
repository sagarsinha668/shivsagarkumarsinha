// Plain-text profile for AI assistants and answer engines, generated from the same data as the site.
import type { APIRoute } from 'astro';
import { person, caseStudies, experience, stack, liveSites } from '../data/content';

export const GET: APIRoute = ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const body = [
    `# ${person.name}`,
    '',
    `> ${person.summary} Based in ${person.location}. ${person.status}.`,
    '',
    '## Contact',
    `- WhatsApp / phone: ${person.phone}`,
    `- Email: ${person.email}`,
    `- LinkedIn: ${person.linkedin}`,
    `- GitHub: ${person.github}`,
    `- Resume (PDF): ${u(person.resume)}`,
    '',
    '## Case studies',
    ...caseStudies.map((c) => `- [${c.title}](${u(`/projects/${c.slug}/`)}): ${c.summary} Stack: ${c.stack.join(', ')}.`),
    '',
    '## Experience',
    ...experience.map((e) => `- ${e.role}, ${e.org} (${e.when}). ${e.text}`),
    '',
    '## Skills',
    ...stack.map((g) => `- ${g.key.replace('_', ' / ')}: ${g.items.join(', ')}`),
    '',
    '## Live websites',
    ...liveSites.filter((s) => s.url).map((s) => `- ${s.name} (${s.type}): ${s.url}`),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
