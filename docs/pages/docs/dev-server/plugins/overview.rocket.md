```js server
export const config = {
  path: '/docs/dev-server/plugins/overview/',
  metadata: {
    title: 'Overview',
  },
  menu: {
    iconName: 'file-text',
    order: 1,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="plugins-overview"></span>

# Overview

Web Dev Server comes with a few plugins out of the box.

See

- [esbuild](/docs/dev-server/plugins/esbuild/)
- [rollup](/docs/dev-server/plugins/rollup/)
- [import-maps](/docs/dev-server/plugins/import-maps/)
- [legacy](/docs/dev-server/plugins/legacy/)
- [hmr](/docs/dev-server/plugins/hmr/)

If you have more specific needs it's best to [write your own plugin](/docs/dev-server/writing-plugins/overview/).
