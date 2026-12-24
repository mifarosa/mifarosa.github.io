// Lesson progress, kept only in this browser
const KEY = 'learn-done';

export function doneLessons(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { return new Set(); }
}

export function setDone(slug: string, on: boolean) {
  const done = doneLessons();
  if (on) done.add(slug); else done.delete(slug);
  try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { /* private mode: nothing to keep */ }
}
