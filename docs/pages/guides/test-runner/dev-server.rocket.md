```js server
export const config = {
  path: '/guides/test-runner/dev-server/',
  metadata: {
    title: 'Dev Server',
  },
  menu: {
    iconName: 'file-text',
    order: 60,
  },
};
export { layout, components } from '../../layout.mjs';
```

<span id="test-runner-dev-server"></span>

# Dev Server

Web Test Runner is based on Web Dev Server and shares the same configuration.

You can view the dev server documentation to learn how to set this up.

**Guides:**

- [Using plugins](/guides/dev-server/using-plugins/)
- [Typescript and JSX](/guides/dev-server/typescript-and-jsx/)
- [Browser support](/guides/dev-server/browser-support/)

**Documentation:**

- [Configuration](/docs/dev-server/cli-and-configuration/)
- [Middleware](/docs/dev-server/middleware/)
- [Rollup plugin](/docs/dev-server/plugins/rollup/)
- [Esbuild plugin](/docs/dev-server/plugins/esbuild/)
