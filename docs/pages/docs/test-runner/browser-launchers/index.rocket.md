```js server
export const config = {
  path: '/docs/test-runner/browser-launchers/',
  metadata: {
    title: 'Browser Launchers',
  },
  menu: {
    iconName: 'file-text',
    order: 5,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="test-runner-browser-launchers"></span>

# Browser Launchers

Browser launchers boot up and control a browser instance to run your tests. By default, tests are run with the locally installed instance of Chrome, controlled via `puppeteer-core`.
