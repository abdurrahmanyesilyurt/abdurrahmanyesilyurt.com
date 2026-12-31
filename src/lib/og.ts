// Paylaşım (Open Graph) görselleri: build sırasında satori ile SVG'ye, sharp ile PNG'ye çevrilir.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { cv, t } from '../data/cv';
import type { Lang } from '../i18n/ui';
import { formatPostDate, postMeta, type Post } from './posts';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// Sitenin renkleri (global.css)
const color = { ground: '#050505', ink: '#ecebe8', ink2: '#a9a7a3', light: '#cbbfb5', dark: '#13110f' };

// satori WOFF2 okuyamadığı için Fontsource paketindeki WOFF dosyaları kullanılır.
// Latin ve Latin-Ext (ş, ğ, İ...) ayrı dosyalar; farklı adlarla yüklenip fontFamily'de
// "Sans, SansExt" diye sıralanınca satori eksik harfi ikinci dosyadan alıyor.
const fontDir = join(process.cwd(), 'node_modules/@fontsource/mona-sans/files');
const fontFiles = ([500, 600] as const).flatMap((weight) => [
  { name: 'Sans', file: `mona-sans-latin-${weight}-normal.woff`, weight, style: 'normal' as const },
  { name: 'SansExt', file: `mona-sans-latin-ext-${weight}-normal.woff`, weight, style: 'normal' as const },
]);
const SANS = 'Sans, SansExt';

let fontsPromise: ReturnType<typeof loadFonts> | undefined;
async function loadFonts() {
  return Promise.all(
    fontFiles.map(async ({ name, file, weight, style }) => ({
      name,
      data: await readFile(join(fontDir, file)),
      weight,
      style,
    })),
  );
}

// satori React öğesi bekler; React olmadan aynı biçimdeki düz nesnelerle çalışır
type Node = {
  type: string;
  props: { style?: Record<string, unknown>; children?: Node | string | (Node | string)[]; src?: string; width?: number; height?: number };
};
const el = (style: Record<string, unknown>, children?: Node['props']['children']): Node => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

const domain = 'abdurrahmanyesilyurt.com';

// Giriş sahnesinin sabit karesi, adın durduğu alt kısmı koyulaşmış hâlde
async function hall(): Promise<string> {
  const shade = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-opacity="0"/><stop offset=".72" stop-opacity=".78"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
  const image = await sharp(join(process.cwd(), 'src/assets/salon.webp'))
    .resize({ width: OG_WIDTH, height: OG_HEIGHT, fit: 'cover', position: 'top' })
    .composite([{ input: shade }])
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${image.toString('base64')}`;
}

// border-box: satori 0.67'den beri boşluk (padding) yüksekliğe eklendiği için alttaki yazılar görselin dışına taşıyordu
const page = (style: Record<string, unknown>, children: Node[]): Node =>
  el({ width: OG_WIDTH, height: OG_HEIGHT, boxSizing: 'border-box', position: 'relative', fontFamily: SANS, fontWeight: 500, ...style }, children);

export async function homeCard(lang: Lang): Promise<Node> {
  const size = { width: OG_WIDTH, height: OG_HEIGHT };
  return page({ backgroundColor: color.ground, color: color.ink, flexDirection: 'column', justifyContent: 'flex-end', padding: '0 56px 48px' }, [
    { type: 'img', props: { src: await hall(), ...size, style: { position: 'absolute', left: 0, top: 0, ...size } } },
    // position: relative olmayan yazılar fotoğrafın altında kalıyor
    el({ position: 'relative', fontWeight: 600, fontSize: 94, lineHeight: 1.1, letterSpacing: -5 }, cv.name),
    el({ position: 'relative', marginTop: 14, justifyContent: 'space-between', fontSize: 30, letterSpacing: -0.5 }, [
      el({}, t(cv.title, lang)),
      el({ color: color.ink2 }, domain),
    ]),
  ]);
}

export function postCard(post: Post): Node {
  const { lang } = postMeta(post);
  const { title, date } = post.data;
  const fontSize = title.length <= 36 ? 108 : title.length <= 64 ? 88 : 70;

  return page({ backgroundColor: color.light, color: color.dark, flexDirection: 'column', justifyContent: 'space-between', padding: '50px 56px 48px' }, [
    el({ fontWeight: 600, fontSize, lineHeight: 1.04, letterSpacing: -fontSize * 0.05, maxWidth: 1080 }, title),
    el({ justifyContent: 'space-between', fontSize: 30, letterSpacing: -0.5 }, [el({}, cv.name), el({}, formatPostDate(date, lang))]),
  ]);
}

export async function renderPng(card: Node): Promise<ArrayBuffer> {
  fontsPromise ??= loadFonts();
  // satori'nin tipi React öğesi ister; aynı biçimdeki düz nesne verildiği için tip dönüştürülüyor
  const svg = await satori(card as unknown as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: await fontsPromise,
  });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return Uint8Array.from(png).buffer;
}
