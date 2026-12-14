/// <reference types="astro/client" />

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { root } from 'astro:config/server';
import sharp from 'sharp';

import { sectionLabels } from './sections';

const logo = readFileSync(new URL('../docs/_assets/logo.svg', root)).toString('base64');

interface Entry {
  id: string;
  data: { title: string; head?: { tag: string; attrs?: Record<string, unknown> }[] };
}

// Generate images only for known content sections.
// A page-level og:image opts out.
export function shouldGenerateSocialImage({ id, data }: Entry) {
  if (!(id.split('/')[0] in sectionLabels)) return false;
  return !data.head?.some(({ tag, attrs }) => tag === 'meta' && attrs?.property === 'og:image');
}

const escape = (text: string) => text.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);

async function renderSocialImage({ id, data }: Entry) {
  const parts = data.title.split(': ');
  const title = parts.at(-1) ?? '';
  const parent = parts.length > 1 ? parts.at(-2) : undefined;
  const section = sectionLabels[id.split('/')[0]];
  const titleSize = Math.min(80, Math.floor(1060 / (title.length * 0.6)));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#fff"/>
  <circle cx="1050" cy="230" r="580" fill="#ebebeb"/>
  <image x="750" y="100" width="380" height="380" href="data:image/svg+xml;base64,${logo}"/>
  <g font-family="DejaVu Sans, Verdana, sans-serif" font-weight="bold" fill="#000">
    <text x="70" y="200" font-size="${titleSize}">${escape(title)}</text>
    ${parent ? `<text x="70" y="320" font-size="52">in ${escape(parent)}</text>` : ''}
  </g>
  <text x="70" y="560" font-family="DejaVu Serif, Georgia, serif" font-size="36" fill="#808080">Modern Web ${section}</text>
</svg>`;

  return sharp(Buffer.from(svg)).png().toBuffer();
}

const socialImages = new Map<string, Promise<{ path: string; image: Buffer }>>();

export function generateSocialImage(entry: Entry) {
  const key = JSON.stringify([entry.id, entry.data.title]);
  let result = socialImages.get(key);
  if (!result) {
    result = renderSocialImage(entry).then(image => {
      const hash = createHash('sha256').update(image).digest('hex').slice(0, 16);
      return { path: `/social/${entry.id}.${hash}.png`, image };
    });
    socialImages.set(key, result);
  }
  return result;
}
