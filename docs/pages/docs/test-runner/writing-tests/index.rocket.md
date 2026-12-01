```js server
export const config = {
  path: '/docs/test-runner/writing-tests/',
  metadata: {
    title: 'Writing Tests',
  },
  menu: {
    iconName: 'file-text',
    order: 3,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="test-runner-writing-tests"></span>

# Writing Tests

Web test runners reads the configured test files, and runs them inside each of the configured browsers. Each test file runs in it's own browser environment, there is no shared state between tests. This enables concurrency and keeps tests isolated.
