import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';

import { generateSocialImage, shouldGenerateSocialImage } from '../../social-image';

export const getStaticPaths = (async () => {
  const entries = await getCollection('docs');
  return Promise.all(
    entries.filter(shouldGenerateSocialImage).map(async entry => {
      const { path, image } = await generateSocialImage(entry);
      return { params: { slug: path.slice('/social/'.length, -'.png'.length) }, props: { image } };
    }),
  );
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(props.image), {
    headers: { 'Content-Type': 'image/png' },
  });
