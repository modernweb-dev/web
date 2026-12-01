```js server
export const config = {
  path: '/guides/',
  metadata: {
    title: 'Learning Modern Web',
  },
  menu: {
    iconName: 'file-text',
    order: 10,
  },
};
export { layout, components } from '../layout.mjs';
```

# Learning Modern Web

In this section, we help you become confident in building for the modern web.

## Going Buildless

Modern browsers have come a long way, and today are a powerful platform for building websites and applications. Our goal is to work with what's available in the browser first before reaching for custom solutions.

In this section we'd like to show you some buildless approaches and workflows, that might help you replace some of your tooling with built-in browser functionalities.

- [Getting Started](/guides/going-buildless/getting-started/)
- [Serving](/guides/going-buildless/serving/)
- [CSS](/guides/going-buildless/css/)
- [ES Modules](/guides/going-buildless/es-modules/)

## Web Test Runner

Testing your code is important to have the confidence to release often. When all your tests are passing, that means you're good to go! In this section, we go step by step through different workflows using our test runner.

- [Getting Started](/guides/test-runner/getting-started/)
- [Watch and debug](/guides/test-runner/watch-and-debug/)
- [Browsers](/guides/test-runner/browsers/)
- [Responsive](/guides/test-runner/responsive/)
- [Code Coverage](/guides/test-runner/code-coverage/)

## Dev Server

- [Getting Started](/guides/dev-server/getting-started/)
- [TypeScript and JSX](/guides/dev-server/typescript-and-jsx/)
- [Writing Plugins](/guides/dev-server/writing-plugins/)
