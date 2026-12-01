```js server
export const config = {
  path: '/guides/going-buildless/getting-started/',
  metadata: {
    title: 'Getting Started',
  },
  menu: {
    iconName: 'file-text',
    order: 5,
  },
};
export { layout, components } from '../../layout.mjs';
```

<span id="going-buildless-getting-started"></span>

# Getting Started

At Modern Web, it is our goal to help developers discover buildless workflows, by working closely with the browser rather than lots of complex tooling and abstractions. In this section, we've gathered several tips, tricks, and alternatives to help you discover the browsers native capabilities, and to go buildless.

Over the last several years, web development has become almost synonymous with web _framework_ development. Indeed, the proliferation and popularity of front-end web frameworks has led many in the industry to know more about their framework of choice than they do about the underlying platform.

We feel the best way to become a well-rounded and highly-capable web developer is to focus first on learning what the web platform has to offer with as few frameworks and tools added on top as possible.

[MDN](https://developer.mozilla.org) is an excellent resource for learning web APIs and practices. We recommend [MDN's Getting started with the web](https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web) as the foundation of any web development curriculum.

In this section we'd like to show you some buildless approaches and workflows, that might allow you to replace some of your tooling with built-in browser functionalities.

- [Serving](/guides/going-buildless/serving/)
- [CSS](/guides/going-buildless/css/)
- [ES Modules](/guides/going-buildless/es-modules/)
