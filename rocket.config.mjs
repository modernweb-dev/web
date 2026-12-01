/** @type {import('@rocket/js/types.js').RocketConfig} */
export default {
  includeGlobs: ['docs/pages/**/*.rocket.{md,js}'],
  siteOrigin: 'https://modern-web.dev',
  siteHeadMetadata: {
    siteName: 'Modern Web',
    defaultDescription: 'Guides, tools and libraries for modern web development.',
    language: 'en',
    icons: {
      ico: '/favicon.ico',
      appleTouchIcon: '/_merged_assets/_static/icons/apple-touch-icon.png',
    },
    themeColor: '#1d3557',
  },
};
