export const sectionLabels: Record<string, string> = {
  docs: 'Docs',
  guides: 'Guides',
  blog: 'Blog',
  discover: 'Discover',
};

export const sidebarSections = [
  { id: 'guides', label: sectionLabels.guides },
  { id: 'docs', label: sectionLabels.docs },
];

export const headerSections = [...sidebarSections, { id: 'blog', label: sectionLabels.blog }];
