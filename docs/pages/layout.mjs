import { atlasDocComponents, atlasDocLayout } from '@rocket/js/layouts/atlasDoc.js';
import { atlasHeroComponents, atlasHeroLayout } from '@rocket/js/layouts/atlasHero.js';
import { html } from 'lit';
import { readFileSync } from 'node:fs';

const headerData = {
  logo: ['/assets/logo.svg'],
  homeLink: '/',
  socials: [{ name: 'github', url: 'https://github.com/modernweb-dev/web' }],
  navLinks: [
    { text: 'Guides', href: '/guides/' },
    { text: 'Docs', href: '/docs/' },
    { text: 'Blog', href: '/blog/' },
    { text: 'About', href: '/discover/about/' },
    { text: 'Search', href: '/search/' },
  ],
};

const headContent = () => html`
  <link rel="manifest" href="/_merged_assets/webmanifest.json" />
  <script>
    if (
      'serviceWorker' in navigator &&
      location.hostname !== 'localhost' &&
      location.hostname !== '127.0.0.1'
    ) {
      navigator.serviceWorker.register('/sw.js').catch(error => {
        console.error('Unable to register the Modern Web service worker', error);
      });
    }
  </script>
`;

const footerData = [
  {
    title: 'Discover',
    links: [
      { text: 'Blog', href: '/blog/' },
      { text: 'About', href: '/discover/about/' },
      { text: 'Search', href: '/search/' },
      { text: 'Help and Feedback', href: 'https://github.com/modernweb-dev/web/issues' },
    ],
  },
  {
    title: 'Follow',
    links: [
      { text: 'GitHub', href: 'https://github.com/modernweb-dev/web' },
      { text: 'Twitter', href: 'https://twitter.com/modern_web_dev' },
      { text: 'Discord', href: '/discover/discord/' },
    ],
  },
  {
    title: 'Support',
    links: [
      { text: 'Sponsor', href: 'https://opencollective.com/modern-web' },
      {
        text: 'Contribute',
        href: 'https://github.com/modernweb-dev/web/blob/master/CONTRIBUTING.md',
      },
    ],
  },
];

export const components = atlasDocComponents;
export const layout = pageData =>
  atlasDocLayout(pageData, { headerData, footerData, stylesheets: ['/theme.css'], headContent });

export const blogLayout = pageData => {
  const posts = pageData.pages
    .query({ pathPrefix: '/blog/' })
    .filter(page => page.path !== '/blog/');
  pageData.content = html`${pageData.content}
    <ul>
      ${posts.map(post => html`<li><a href=${post.path}>${post.metadata.title}</a></li>`)}
    </ul>`;
  return layout(pageData);
};

export const searchLayout = pageData =>
  atlasDocLayout(pageData, {
    headerData,
    footerData,
    stylesheets: ['/theme.css'],
    headContent: () => {
      // Rocket's dev server does not route browser fetches to JSON Pages.
      const entries = pageData.pages
        .query()
        .filter(
          page =>
            page.file.endsWith('.rocket.md') && !['/404.html', '/search/'].includes(page.path),
        )
        .map(page => ({
          path: page.path,
          title: page.metadata.title,
          text: readFileSync(page.file, 'utf8').replace(/^```js server\n[\s\S]*?\n```\n/, ''),
        }));
      return html`${headContent()}<meta
          name="site-search-index"
          content=${JSON.stringify(entries)}
        />`;
    },
  });

export const heroComponents = atlasHeroComponents;
export const heroLayout = pageData =>
  atlasHeroLayout(pageData, {
    headerData,
    footerData,
    stylesheets: ['/theme.css'],
    headContent,
    heroMainData: {
      title: 'Guides, tools and libraries for modern web development.',
      setupLink: '/guides/',
      setupText: 'Follow Guides',
      documentationLink: '/docs/',
      documentationText: 'Browse Docs',
      logoNoText: '/assets/logo.svg',
    },
  });
