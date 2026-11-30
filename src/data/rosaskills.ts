// Claude skills from the public mifarosa/rosaskills repo, read at build time.
// Every top-level folder with a SKILL.md is a skill; its name and description come from the frontmatter.
// The deploy workflow also runs daily, so a new folder shows up on the site without touching this repo.
const REPO = 'mifarosa/rosaskills';
const BRANCH = 'main';
export const repoUrl = `https://github.com/${REPO}`;

export interface Skill { name: string; description: string; url: string }

const raw = (path: string) => `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${path}`;

async function getText(url: string, headers: Record<string, string> = {}) {
  // Plain bodies: during the Astro build some proxies hand back gzip that the fetch polyfill doesn't unpack
  const res = await fetch(url, { headers: { 'Accept-Encoding': 'identity', ...headers } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

// Folder names: from the GitHub API, or (if that is unreachable or rate limited) from the README's links
async function folders(): Promise<string[]> {
  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const list = JSON.parse(await getText(`https://api.github.com/repos/${REPO}/contents/?ref=${BRANCH}`, headers));
    return list.filter((e: { type: string; name: string }) => e.type === 'dir' && !e.name.startsWith('.')).map((e: { name: string }) => e.name);
  } catch (e) {
    console.warn(`[rosaskills] contents API failed (${(e as Error).message}); using README links`);
    const readme = await getText(raw('README.md'));
    return [...new Set([...readme.matchAll(/\]\(([\w.-]+)\/\)/g)].map((m) => m[1]))];
  }
}

// Only the two frontmatter keys we show; values may be quoted
function frontmatter(md: string) {
  const block = md.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const get = (key: string) => block.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');
  return { name: get('name'), description: get('description') };
}

async function load(): Promise<Skill[] | null> {
  if (process.env.ROSASKILLS_OFFLINE) return null; // lets the fallback page be checked locally
  try {
    const skills = await Promise.all((await folders()).map(async (dir) => {
      try {
        const fm = frontmatter(await getText(raw(`${dir}/SKILL.md`)));
        return { name: fm.name || dir, description: fm.description || '', url: `${repoUrl}/tree/${BRANCH}/${dir}` };
      } catch { return null; } // a folder without SKILL.md is not a skill
    }));
    return skills.filter((s): s is Skill => !!s).sort((a, b) => a.name.localeCompare(b.name));
  } catch (e) {
    // A GitHub hiccup must not block the rest of the site from deploying
    console.warn(`[rosaskills] could not load skills: ${(e as Error).message}`);
    return null;
  }
}

let cached: Promise<Skill[] | null> | undefined;
export const rosaskills = () => (cached ??= load());
