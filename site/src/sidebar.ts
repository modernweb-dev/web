import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { sidebarSections } from './sections';

// Starlight builds one sidebar containing both Guides and Docs. The header treats them as
// separate sections, so use the first URL segment to show only the active section’s pages.
export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const section = sidebarSections.find(({ id }) => id === route.id.split('/')[0]);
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

  // The header already links to the section landing page.
  const root = `/${section.id}/`;
  route.sidebar = group.entries.filter(entry => entry.type !== 'link' || entry.href !== root);

  for (const direction of ['prev', 'next'] as const) {
    const link = route.pagination[direction];
    if (link && !link.href.startsWith(root)) route.pagination[direction] = undefined;
  }
});
