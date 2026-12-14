import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { sections } from './sections';

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const section = sections.find(({ id }) => id === route.id.split('/')[0]);
  const group = route.sidebar.find(
    entry => entry.type === 'group' && entry.label === section?.label,
  );

  if (!section || group?.type !== 'group') {
    route.sidebar = [];
    route.hasSidebar = false;
    const { toc } = route;
    if (
      toc &&
      !route.headings.some(
        ({ depth }) => depth >= toc.minHeadingLevel && depth <= toc.maxHeadingLevel,
      )
    ) {
      route.toc = undefined;
    }
    return;
  }

  const root = `/${section.id}/`;
  route.sidebar = group.entries.filter(entry => entry.type !== 'link' || entry.href !== root);

  for (const direction of ['prev', 'next'] as const) {
    const link = route.pagination[direction];
    if (link && !link.href.startsWith(root)) route.pagination[direction] = undefined;
  }
});
