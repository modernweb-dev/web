import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';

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
  locals.starlightRoute.sidebar = labelGroups(locals.starlightRoute.sidebar);
});
