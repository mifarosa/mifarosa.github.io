// Build-time snapshot of the activity feed (see activity-core.ts). Every deploy refreshes it, and the
// daily scheduled deploy keeps it from going stale; the page also refreshes itself in the browser.
import { fetchActivity, type ActivityEvent } from './activity-core';

async function load(): Promise<ActivityEvent[] | null> {
  if (process.env.ACTIVITY_OFFLINE) return null; // lets the fallback page be checked locally
  try {
    const headers: Record<string, string> = { 'Accept-Encoding': 'identity' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    return await fetchActivity(headers);
  } catch (e) {
    // A GitHub hiccup must not block the rest of the site from deploying
    console.warn(`[activity] could not load: ${(e as Error).message}`);
    return null;
  }
}

let cached: Promise<ActivityEvent[] | null> | undefined;
export const activity = () => (cached ??= load());
