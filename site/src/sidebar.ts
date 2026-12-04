import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';

import { sections } from './sections';

type Entries = StarlightRouteData['sidebar'];

// Format generated folder names and show single-page folders as regular links.
function labelGroups(entries: Entries): Entries {
  return entries.map(entry => {
    if (entry.type === 'link') return entry;
    const children = labelGroups(entry.entries);
    if (!('autogenerate' in entry)) return { ...entry, entries: children };
    if (children.length === 1) return children[0];
    const label = entry.label.replace(/(^|-)(\w)/g, (_, separator: string, letter: string) =>
      (separator ? ' ' : '') + letter.toUpperCase(),
    );
    return { ...entry, label, entries: children };
  });
}

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const section = sections.find(({ id }) => id === route.id.split('/')[0]);
  const group = route.sidebar.find(entry => entry.type === 'group' && entry.label === section?.label);

  if (!section || group?.type !== 'group') {
    route.sidebar = [];
    const { toc } = route;
    route.hasSidebar = route.hasSidebar && !!toc && route.headings.some(
      ({ depth }) => depth >= toc.minHeadingLevel && depth <= toc.maxHeadingLevel,
    );
    return;
  }

  const root = `/${section.id}/`;
  route.sidebar = labelGroups(group.entries.filter(entry => entry.type !== 'link' || entry.href !== root));
  for (const entry of route.sidebar) {
    if (entry.type === 'group') entry.collapsed = false;
  }
  if (route.id === section.id) route.toc = undefined;

  for (const direction of ['prev', 'next'] as const) {
    const link = route.pagination[direction];
    if (link && !link.href.startsWith(root)) route.pagination[direction] = undefined;
  }
});
