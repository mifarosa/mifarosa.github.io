// What I'm working on, from GitHub: pull requests across my public repos plus the site's deploy runs.
// Used twice: at build time (src/data/activity.ts) for the snapshot every visitor gets, and in the browser
// (src/pages/activity.astro) to refresh it when the page opens. No Node-only APIs here.
export const OWNER = 'mifarosa';
export const SITE_REPO = `${OWNER}/mifarosa.github.io`;
export const profileUrl = `https://github.com/${OWNER}`;

export type Kind = 'opened' | 'merged' | 'closed' | 'deploy';

export interface ActivityEvent {
  at: string;          // ISO time of the event
  kind: Kind;
  repo: string;        // short repo name
  number?: number;     // PR number (not for deploys)
  title: string;
  url: string;
  ok?: boolean;        // deploys only: succeeded
  detail?: string;     // deploys only: "success · 54 s · dfe4112"
}

interface SearchItem {
  number: number; title: string; html_url: string; repository_url: string; state: string;
  created_at: string; closed_at: string | null; pull_request?: { merged_at: string | null };
}
interface Run {
  name: string; display_title: string; html_url: string; status: string; conclusion: string | null;
  head_sha: string; run_started_at: string; updated_at: string; created_at: string;
}

const API = 'https://api.github.com';

export function prEvents(items: SearchItem[]): ActivityEvent[] {
  const out: ActivityEvent[] = [];
  for (const it of items) {
    if (!it.pull_request) continue;
    const base = { repo: it.repository_url.split('/').pop() || '', number: it.number, title: it.title, url: it.html_url };
    out.push({ ...base, kind: 'opened', at: it.created_at });
    const merged = it.pull_request.merged_at;
    if (merged) out.push({ ...base, kind: 'merged', at: merged });
    else if (it.state === 'closed' && it.closed_at) out.push({ ...base, kind: 'closed', at: it.closed_at });
  }
  return out;
}

export function deployEvents(runs: Run[]): ActivityEvent[] {
  return runs.filter((r) => r.name === 'Deploy to GitHub Pages').map((r) => {
    const done = r.status === 'completed';
    const secs = Math.max(0, Math.round((Date.parse(r.updated_at) - Date.parse(r.run_started_at || r.created_at)) / 1000));
    const took = secs >= 60 ? `${Math.floor(secs / 60)} min ${secs % 60} s` : `${secs} s`;
    return {
      kind: 'deploy' as const,
      at: done ? r.updated_at : r.run_started_at || r.created_at,
      repo: SITE_REPO.split('/')[1],
      title: 'Deploy to GitHub Pages',
      url: r.html_url,
      ok: done ? r.conclusion === 'success' : undefined,
      detail: done ? `${r.conclusion} · ${took} · ${r.head_sha.slice(0, 7)}` : `running · ${r.head_sha.slice(0, 7)}`,
    };
  });
}

// Newest first. Pull requests are required; deploy runs are a bonus and may fail on their own.
export async function fetchActivity(headers: Record<string, string> = {}): Promise<ActivityEvent[]> {
  const get = async (path: string) => {
    const res = await fetch(`${API}${path}`, { headers: { Accept: 'application/vnd.github+json', ...headers } });
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    return res.json();
  };
  const [prs, runs] = await Promise.all([
    get(`/search/issues?q=${encodeURIComponent(`user:${OWNER} type:pr`)}&sort=updated&order=desc&per_page=40`),
    get(`/repos/${SITE_REPO}/actions/runs?per_page=15`).catch(() => ({ workflow_runs: [] })),
  ]);
  return [...prEvents(prs.items ?? []), ...deployEvents(runs.workflow_runs ?? [])]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 60);
}

// Always Türkiye time (UTC+3, no DST) in a fixed zone, so the build-time snapshot and the browser refresh print the same thing
const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export function stamp(iso: string) {
  const part = Object.fromEntries(fmt.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${part.month} ${part.day}  ${part.hour}:${part.minute}`;
}

export const kindLabel: Record<Kind, string> = { opened: 'OPENED', merged: 'MERGED', closed: 'CLOSED', deploy: 'DEPLOY' };
