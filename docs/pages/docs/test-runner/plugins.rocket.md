```js server
export const config = {
  path: '/docs/test-runner/plugins/',
  metadata: {
    title: 'Plugins',
  },
  menu: {
    iconName: 'file-text',
    order: 7,
  },
};
export { layout, components } from '../../layout.mjs';
```

<span id="test-runner-plugins"></span>

# Plugins

The test runner uses `@web/dev-server` to your test files to the browser. The dev server has many configuration options, a plugin system to do code transformations, and middleware to change the server's behavior.

We recommend reading these pages:

- [Plugins](/docs/dev-server/plugins/overview/) for a general overview
- [esbuild](/docs/dev-server/plugins/esbuild/) for TS, JSX and TSX
- [rollup](/docs/dev-server/plugins/rollup/) for using rollup plugins
- [Writing plugins](/docs/dev-server/writing-plugins/overview/)
