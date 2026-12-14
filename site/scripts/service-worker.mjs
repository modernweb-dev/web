import { generateSW } from 'workbox-build';

await generateSW({
  globDirectory: '../_site',
  globPatterns: ['**/*.{html,css,js,svg,png,jpg,ico,webp,woff2,json,xml}', 'pagefind/**/*'],
  ignoreURLParametersMatching: [
    /^utm_/,
    /^fbclid$/,
    /^ts$/, // Pagefind adds a timestamp when fetching its manifest, including while offline.
  ],
  sourcemap: false,
  swDest: '../_site/sw.js',
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
});
