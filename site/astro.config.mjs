import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { sections } from './src/sections';
import { documentationLinks, liveHtmlExamples } from './markdown.mjs';

export default defineConfig({
  site: 'https://modern-web.dev',
  trailingSlash: 'always',
  outDir: '../_site',
  // Astro uses a newer cookie API than the development server in this workspace.
  vite: {
    environments: { prerender: { resolve: { noExternal: ['cookie'] } } },
    plugins: [
      viteStaticCopy({
        targets: [
          { src: '../docs/{guides,blog}/**/*.{png,jpg}', dest: '.', rename: { stripBase: 1 } },
        ],
      }),
    ],
  },
  markdown: { processor: unified({ remarkPlugins: [documentationLinks, liveHtmlExamples] }) },
  integrations: [
    starlight({
      title: 'Modern Web',
      description: 'Guides, tools and libraries for modern web development.',
      logo: { src: '../docs/_assets/logo.svg', alt: 'Tilted sphere with longitudinal stripes' },
      favicon: '/favicon.ico',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/modernweb-dev/web' }],
      editLink: { baseUrl: 'https://github.com/modernweb-dev/web/edit/master/site/' },
      markdown: { processedDirs: ['../docs'] },
      head: [
        { tag: 'link', attrs: { rel: 'manifest', href: '/assets/webmanifest.json' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/assets/apple-touch-icon.png' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#1d3557' } },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image',
            content: 'https://modern-web.dev/assets/social-media-image.jpg',
          },
        },
        { tag: 'meta', attrs: { name: 'twitter:creator', content: '@modern_web_dev' } },
      ],
      tableOfContents: { maxHeadingLevel: 2 },
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        TwoColumnContent: './src/components/ArticleLayout.astro',
        PageFrame: './src/components/PageFrame.astro',
        PageTitle: './src/components/PageTitle.astro',
      },
      customCss: ['./src/site.css'],
      routeMiddleware: './src/sidebar.ts',
      sidebar: sections.map(({ label, id }) => ({
        label,
        collapsed: true,
        items: [{ autogenerate: { directory: `../docs/${id}`, collapsed: true } }],
      })),
    }),
  ],
});
