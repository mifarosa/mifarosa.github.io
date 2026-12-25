// Which pages get their own share image, and what is written on it.
// A page listed here uses /og/<path>.png; every other page keeps /og-image.png.
import { getCollection } from 'astro:content';
import { profile } from '../data/profile';
import { indexUrl, lessons, lessonUrl, slugOf, ui, type Lang } from '../data/learn';

export interface Card {
  label: string;      // small line above the title
  title: string;
  text: string;
  icon?: string;      // square image under public/
}

const sections: Record<string, Card> = {
  '/cv': { label: 'CV', title: profile.name, text: profile.title },
  '/projects': { label: 'mifarosa.com', title: 'Projects', text: 'Backend services, developer tools and apps' },
  '/skills': { label: 'mifarosa.com', title: 'Claude skills', text: 'Ready to install in Claude and Claude Code' },
  '/activity': { label: 'mifarosa.com', title: 'Activity', text: 'What I’m working on right now' },
  '/games': { label: 'mifarosa.com', title: 'Games', text: 'Small games that run in your browser' },
  '/blog': { label: 'mifarosa.com', title: 'Blog', text: 'Notes on software engineering and the projects I work on' },
  '/unfiltered': { label: 'mifarosa.com', title: 'Unfiltered', text: 'Food I cook, places I go and everyday moments' },
};

async function build() {
  const all = new Map<string, Card>(Object.entries(sections));
  for (const { id, data } of await getCollection('blog', (p) => !p.data.draft))
    all.set(`/blog/${id}`, { label: 'Blog', title: data.title, text: data.description });
  for (const { id, data } of await getCollection('projects'))
    all.set(`/projects/${id}`, { label: 'Project', title: data.title, text: data.subtitle, icon: data.icon });
  for (const lang of ['en', 'tr'] as Lang[]) {
    const t = ui[lang];
    const list = await lessons(lang);
    all.set(indexUrl(lang), { label: t.learn, title: t.courseTitle, text: t.facts[0] });
    for (const l of list)
      all.set(lessonUrl(lang, slugOf(l)), { label: `${t.learn} · ${t.lesson} ${l.data.order}`, title: l.data.title, text: l.data.description });
  }
  return all;
}

let cached: ReturnType<typeof build> | undefined;
/** Share cards by page path. Read once per build, and fresh on every request in `astro dev`. */
export const cards = () => (import.meta.env.DEV ? build() : (cached ??= build()));

export const cardImage = (path: string) => `/og${path}.png`;
