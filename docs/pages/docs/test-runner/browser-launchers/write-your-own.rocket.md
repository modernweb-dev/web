```js server
export const config = {
  path: '/docs/test-runner/browser-launchers/write-your-own/',
  metadata: {
    title: 'Write Your Own',
  },
  menu: {
    iconName: 'file-text',
    order: 90,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="browser-launchers-write-your-own"></span>

# Write Your Own

A browser launcher handles booting up or connecting to a browser, visiting a URL and closing the browser when tests finish.

If you want to implement your own browser launcher, it's best to look at the [interface in the source code](https://github.com/modernweb-dev/web/blob/master/packages/test-runner-core/src/browser-launcher/BrowserLauncher.ts).

For a reference implementation, you can take a look at [@web/test-runner-chrome](https://github.com/modernweb-dev/web/tree/master/packages/test-runner-chrome).
