```js server
export const config = {
  path: '/docs/building/overview/',
  metadata: {
    title: 'Overview',
  },
  menu: {
    iconName: 'file-text',
    order: 10,
  },
};
export { layout, components } from '../../layout.mjs';
```

<span id="building-overview"></span>

# Overview

Building for production is important to ensure that the smallest possible payload gets shipped to your users.
