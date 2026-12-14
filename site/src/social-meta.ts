import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

import { generateSocialImage, shouldGenerateSocialImage } from './social-image';

export const onRequest = defineRouteMiddleware(async context => {
  const route = context.locals.starlightRoute;
  if (!shouldGenerateSocialImage(route.entry)) return;

  const { path } = await generateSocialImage(route.entry);
  const image = new URL(path, context.site).href;
  route.head = route.head.filter(
    ({ attrs }) => attrs?.property !== 'og:image' && attrs?.name !== 'twitter:image',
  );
  route.head.push(
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
  );
});
