// Draws one 1200x630 share image: satori lays out the text as SVG paths, sharp turns that into a PNG
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import type { Card } from './cards';

export const size = { width: 1200, height: 630 };
const color = { bg: '#f7f8fa', ink: '#16181d', soft: '#3f4550', a: '#b3264f', b: '#7d1a3a' };   // light theme in global.css

const root = process.cwd();
const fontDir = join(root, 'node_modules/@fontsource/atkinson-hyperlegible-next/files');
// Latin first, then the file with the Turkish letters ğ, ş, ı and İ
const fonts = Promise.all((['latin', 'latin-ext'] as const).flatMap((set) => ([400, 700, 800] as const).map(async (weight) => ({
  name: set, weight, style: 'normal' as const,
  data: await readFile(join(fontDir, `atkinson-hyperlegible-next-${set}-${weight}-normal.woff`)),
}))));

const petal = 'M16 16C16 9.5 19.5 4.5 26 4.8 27 11 23 16 16 16Z';   // same shape as Logo.astro
const logo = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 4 24 24" width="240" height="240">${[0, 90, 180, 270]
    .map((r, i) => `<path d="${petal}" fill="${i % 2 ? color.b : color.a}" transform="rotate(${r} 16 16)"/>`).join('')}</svg>`,
).toString('base64')}`;

const box = (style: object, ...children: unknown[]) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const text = (value: string, style: object) => ({ type: 'div', props: { style: { display: 'block', ...style }, children: value } });
const image = (src: string, px: number, radius = 0) => ({ type: 'img', props: { src, width: px, height: px, style: { borderRadius: radius } } });

// The font has no emoji
const plain = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

export async function draw(card: Card): Promise<Buffer> {
  const title = plain(card.title);
  const fontSize = title.length > 75 ? 52 : title.length > 40 ? 62 : 76;
  const icon = card.icon && await sharp(join(root, 'public', card.icon)).resize(400, 400).png().toBuffer();

  const svg = await satori(
    box({ width: '100%', height: '100%', flexDirection: 'column', background: color.bg, fontFamily: 'latin, latin-ext', color: color.ink },
      box({ flex: 1, padding: '64px 72px 0', gap: 56, alignItems: 'center' },
        box({ flex: 1, flexDirection: 'column' },
          text(plain(card.label), { fontSize: 28, fontWeight: 700, color: color.a, marginBottom: 18 }),
          text(title, { fontSize, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em', lineClamp: 4 }),
          text(plain(card.text), { fontSize: 30, lineHeight: 1.4, color: color.soft, marginTop: 24, lineClamp: 2 }),
        ),
        ...(icon ? [image(`data:image/png;base64,${icon.toString('base64')}`, 200, 44)] : []),
      ),
      box({ padding: '0 72px 32px', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: 700 },
        image(logo, 48), text('Mehmet Faruk Gül', {}), text('mifarosa.com', { marginLeft: 'auto', color: color.a }),
      ),
      box({ height: 14 }, box({ flex: 1, background: color.a }), box({ flex: 1, background: color.b })),
    ) as Parameters<typeof satori>[0],
    { ...size, fonts: await fonts },
  );
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}
