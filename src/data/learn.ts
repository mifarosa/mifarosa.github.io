import { getCollection, type CollectionEntry } from 'astro:content';

export type Lang = 'en' | 'tr';
export type Lesson = CollectionEntry<'learn'>;

export const course = 'agents-and-mcp';
export const examplesUrl = 'https://github.com/mifarosa/mifarosa.github.io/tree/main/examples/kitchen';

const base = (lang: Lang) => (lang === 'tr' ? '/tr/learn' : '/learn');
export const indexUrl = base;
export const lessonUrl = (lang: Lang, slug: string) => `${base(lang)}/${course}/${slug}`;
export const slugOf = (l: Lesson) => l.id.split('/').pop()!;
// Components inside lessons use this instead of getting the language passed in every time
export const langOf = (url: URL): Lang => (url.pathname.startsWith('/tr/') ? 'tr' : 'en');

const alternatesFor = (href: (lang: Lang) => string) => [
  { lang: 'en', href: href('en') }, { lang: 'tr', href: href('tr') }, { lang: 'x-default', href: href('en') },
];
export const indexAlternates = alternatesFor(indexUrl);
export const lessonAlternates = (slug: string) => alternatesFor((lang) => lessonUrl(lang, slug));

export async function lessons(lang: Lang): Promise<Lesson[]> {
  const all = await getCollection('learn', (l) => l.id.startsWith(`${course}/`));
  const slugs = (code: Lang) => all.filter((l) => l.id.includes(`/${code}/`)).map(slugOf).sort();
  const [en, tr] = [slugs('en'), slugs('tr')];
  const alone = [...en.filter((s) => !tr.includes(s)), ...tr.filter((s) => !en.includes(s))];
  if (alone.length) throw new Error(`These lessons exist in only one language: ${alone.join(', ')}`);
  return all.filter((l) => l.id.includes(`/${lang}/`)).sort((a, b) => a.data.order - b.data.order);
}

export const ui = {
  en: {
    learn: 'Learn',
    courseTitle: 'Build AI agents and MCP servers',
    courseLede: 'Ten short lessons that take you from “what is an agent?” to your own agent talking to your own MCP server. We build one small kitchen assistant and add one idea at a time.',
    facts: ['Runs on your computer, no API key', 'Python, explained from the first line', 'Every code file is tested'],
    who: 'New to coding? Open the “New to this?” boxes as you go. Already a developer? Skip them; the text reads fine without.',
    lessons: 'Lessons', minutes: 'min', noCode: 'No code', done: 'Done', start: 'Start lesson 1', resume: 'Continue',
    progress: 'done', lesson: 'Lesson', of: 'of', goal: 'By the end', markDone: 'Mark as done', marked: 'Done ✓',
    prev: 'Previous', next: 'Next', sources: 'Sources', checked: 'Facts and code last checked on',
    copy: 'Copy', copied: 'Copied', output: 'You should see something like', run: 'Terminal',
    isNew: 'New to this?', tip: 'Good to know', warn: 'Careful', hint: 'Show a hint', answer: 'Show the answer', claude: 'The same thing with Claude',
    quiz: 'Check yourself', right: 'Right.', wrong: 'Not quite.', allFiles: 'All example files on GitHub', langLabel: 'Language',
    step: 'Step', nextStep: 'Next step', back: 'Back', restart: 'Start again',
  },
  tr: {
    learn: 'Öğren',
    courseTitle: 'Yapay zekâ agent’ı ve MCP sunucusu geliştir',
    courseLede: '“Agent nedir?” sorusundan başlayıp kendi MCP sunucunla konuşan kendi agent’ına varan on kısa ders. Baştan sona küçük bir mutfak asistanı yapıyoruz ve her derste tek bir fikir ekliyoruz.',
    facts: ['Kendi bilgisayarında çalışır, API anahtarı gerekmez', 'Python, ilk satırdan itibaren anlatılır', 'Bütün kod dosyaları test edildi'],
    who: 'Kodlamaya yeni misin? Yol boyunca “Bu konuda yeni misin?” kutularını aç. Zaten yazılımcı mısın? Kutuları atla, metin onlarsız da akar.',
    lessons: 'Dersler', minutes: 'dk', noCode: 'Kod yok', done: 'Bitti', start: '1. dersten başla', resume: 'Devam et',
    progress: 'bitti', lesson: 'Ders', of: '/', goal: 'Dersin sonunda', markDone: 'Bitirdim', marked: 'Bitti ✓',
    prev: 'Önceki', next: 'Sonraki', sources: 'Kaynaklar', checked: 'Bilgi ve kodun son kontrol tarihi:',
    copy: 'Kopyala', copied: 'Kopyalandı', output: 'Buna benzer bir çıktı görmelisin', run: 'Terminal',
    isNew: 'Bu konuda yeni misin?', tip: 'Bilmekte fayda var', warn: 'Dikkat', hint: 'İpucunu göster', answer: 'Cevabı göster', claude: 'Aynısı Claude ile',
    quiz: 'Kendini dene', right: 'Doğru.', wrong: 'Tam değil.', allFiles: 'Bütün örnek dosyalar GitHub’da', langLabel: 'Dil',
    step: 'Adım', nextStep: 'Sonraki adım', back: 'Geri', restart: 'Baştan başla',
  },
} as const;
