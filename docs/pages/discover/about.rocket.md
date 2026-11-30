```js server
export const config = {
  path: '/discover/about/',
  metadata: {
    title: 'About Modern Web',
  },
  menu: {
    iconName: 'file-text',
  },
};
export { layout, components } from '../layout.mjs';
```

# About Modern Web

> Our goal is to provide developers with the guides and tools they need to build for the modern web. We aim to work closely with the browser and avoid complex abstractions.

Modern browsers are a powerful platform for building websites and applications. We try to work with what's available in the browser first before reaching for custom solutions.

When you're working _with_ the browser rather than against it, code, skills, and knowledge remain relevant for a longer time. Development becomes faster and debugging is easier because there are fewer layers of abstractions involved.

At the same time, we are aware of the fact that not all problems can be solved elegantly by the browser today. We support developers making informed decisions about introducing tools and customizations to their projects, in such a way that developers can upgrade later as browser support improves.

## Modern Web Family

The Modern Web Family consists of:

- [modern-web.dev](https://modern-web.dev) with the `@web` npm namespace
- [open-wc.org](https://open-wc.org) with the `@open-wc` npm namespace
